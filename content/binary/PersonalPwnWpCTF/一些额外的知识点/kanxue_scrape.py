import requests
from bs4 import BeautifulSoup
import re
import os
from urllib.parse import urljoin, urlparse
from datetime import datetime


class KanXueSpider:
    def __init__(self, cookies):
        self.session = requests.Session()
        # 修正Cookie格式 - 解析成键值对
        cookie_str = cookies.get("cookie", "")
        cookie_dict = {}
        for item in cookie_str.split('; '):
            if '=' in item:
                key, value = item.split('=', 1)
                cookie_dict[key] = value

        self.session.cookies.update(cookie_dict)
        self.session.headers.update({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36 Edg/149.0.0.0",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6",
            "Referer": "https://bbs.kanxue.com/thread-285201-1.htm"
        })

        # 创建保存目录
        self.timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.output_dir = f"kanxue_article_{self.timestamp}"
        self.images_dir = os.path.join(self.output_dir, "images")
        os.makedirs(self.images_dir, exist_ok=True)

        self.image_counter = 0

    def fetch_article(self, url):
        """获取文章页面"""
        print(f"正在获取文章: {url}")
        response = self.session.get(url)
        response.encoding = 'utf-8'

        if "安全验证" in response.text:
            raise Exception("Cookie可能已过期，请重新登录获取新的Cookie")

        return response.text

    def extract_all_content(self, soup):
        """提取所有内容 - 包括文本、代码、图片、表格"""
        elements = []

        # 1. 首先找到文章内容的主容器 - 根据看雪论坛的结构
        # 尝试多个可能的内容容器
        content_containers = []

        # 查找 message_message_md_type
        content_div = soup.find('div', class_='message_message_md_type')
        if content_div:
            content_containers.append(content_div)

        # 查找 card-body
        card_body = soup.find('div', class_='card-body')
        if card_body:
            content_containers.append(card_body)

        # 查找包含文章内容的div
        for div in soup.find_all('div'):
            if div.get('class') and any('message' in cls for cls in div.get('class', [])):
                content_containers.append(div)

        # 2. 从容器中提取内容
        for container in content_containers:
            elements.extend(self.parse_element_recursive(container))

        # 3. 如果还是没有内容，直接提取所有p标签和代码块
        if not elements:
            print("使用备用提取方法...")
            # 提取所有p标签
            for p in soup.find_all('p'):
                text = p.get_text(strip=True)
                if text:
                    elements.append({'type': 'text', 'content': text})

            # 提取所有代码块
            for pre in soup.find_all('pre'):
                code_text = pre.get_text()
                if code_text.strip():
                    elements.append({'type': 'code', 'content': code_text.strip()})

            # 提取所有图片
            for img in soup.find_all('img'):
                img_url = img.get('src')
                if img_url and not img_url.startswith('data:'):
                    elements.append({
                        'type': 'image',
                        'url': img_url,
                        'alt': img.get('alt', '图片')
                    })

        # 去重并保持顺序
        unique_elements = []
        seen_texts = set()
        for elem in elements:
            # 为每种类型创建唯一标识
            if elem['type'] == 'text':
                key = f"text_{elem['content'][:50]}"
            elif elem['type'] == 'code':
                key = f"code_{elem['content'][:50]}"
            elif elem['type'] == 'image':
                key = f"image_{elem['url']}"
            elif elem['type'] == 'heading':
                key = f"heading_{elem['content']}"
            else:
                key = str(elem)

            if key not in seen_texts:
                seen_texts.add(key)
                unique_elements.append(elem)

        return unique_elements

    def parse_element_recursive(self, elem):
        """递归解析元素"""
        elements = []

        if elem is None:
            return elements

        # 处理文本节点 - 新增
        if hasattr(elem, 'name') and elem.name == '#text':
            text = elem.string.strip() if elem.string else ''
            if text:
                elements.append({'type': 'text', 'content': text})
            return elements

        # 处理标签
        if hasattr(elem, 'name'):
            # 代码块 - 语法高亮
            if elem.name == 'div' and elem.get('class'):
                classes = ' '.join(elem.get('class', []))
                if 'syntaxhighlighter' in classes or 'code' in classes:
                    code_content = self.extract_code_from_highlighter(elem)
                    if code_content:
                        elements.append({'type': 'code', 'content': code_content})
                        return elements

            # 普通代码块
            if elem.name == 'pre':
                code_text = elem.get_text()
                if code_text.strip():
                    elements.append({'type': 'code', 'content': code_text.strip()})
                    return elements

            # 内联代码
            if elem.name == 'code':
                code_text = elem.get_text()
                if code_text.strip():
                    elements.append({'type': 'inline_code', 'content': code_text.strip()})
                    return elements

            # 标题
            if elem.name in ['h1', 'h2', 'h3', 'h4']:
                text = elem.get_text(strip=True)
                if text:
                    level = int(elem.name[1])
                    elements.append({'type': 'heading', 'content': text, 'level': level})
                    return elements

            # 段落
            if elem.name == 'p':
                # 检查是否包含图片
                images = elem.find_all('img')
                if images:
                    for img in images:
                        img_url = img.get('src')
                        if img_url and not img_url.startswith('data:'):
                            elements.append({
                                'type': 'image',
                                'url': img_url,
                                'alt': img.get('alt', '图片')
                            })

                # 提取文本 - 保留所有文本节点和换行
                text_parts = []
                for child in elem.children:
                    if child.name == '#text':
                        # 保留文本内容，包括可能包含的引号
                        text = child.string
                        if text is not None:
                            # 只去除首尾空格，保留内部空格
                            text = text.strip()
                            if text:  # 只有非空文本才添加
                                text_parts.append(text)
                    elif child.name == 'br':
                        # 换行标记，添加换行符
                        text_parts.append('\n')
                    elif child.name == 'code':
                        code_text = child.get_text(strip=True)
                        if code_text:
                            text_parts.append(f"`{code_text}`")
                    elif child.name == 'img':
                        pass  # 跳过图片标签（已单独处理）
                    elif child.name == 'strong' or child.name == 'b':
                        strong_text = child.get_text(strip=True)
                        if strong_text:
                            text_parts.append(f"**{strong_text}**")
                    elif child.name == 'em' or child.name == 'i':
                        em_text = child.get_text(strip=True)
                        if em_text:
                            text_parts.append(f"*{em_text}*")
                    elif child.name == 'span':
                        span_text = child.get_text(strip=True)
                        if span_text:
                            text_parts.append(span_text)
                    else:
                        # 其他标签，递归获取文本
                        child_text = child.get_text(strip=True) if hasattr(child, 'get_text') else ''
                        if child_text:
                            text_parts.append(child_text)

                # 组合文本
                if text_parts:
                    # 用空字符串连接，保留换行符
                    text = ''.join(text_parts)
                    # 清理多余的空行，但保留段落内的换行
                    lines = text.split('\n')
                    cleaned_lines = []
                    for line in lines:
                        if line.strip():
                            cleaned_lines.append(line.strip())
                        else:
                            # 保留空行（用于段落内换行）
                            cleaned_lines.append('')
                    # 重新组合，保留换行
                    text = '\n'.join(cleaned_lines)
                    # 去除首尾多余空行
                    text = text.strip('\n')
                    if text:
                        elements.append({'type': 'text', 'content': text})
                return elements

            # 列表
            if elem.name in ['ul', 'ol']:
                for li in elem.find_all('li', recursive=False):
                    text = li.get_text(strip=True)
                    if text:
                        elements.append({'type': 'list_item', 'content': text})
                return elements

            # 表格 - 修改这里：识别代码表格和普通表格
            if elem.name == 'table':
                # 检查是否是代码块表格（syntaxhighlighter）
                if elem.get('class') and 'syntaxhighlighter' in ' '.join(elem.get('class', [])):
                    code_content = self.extract_code_from_table(elem)
                    if code_content:
                        elements.append({'type': 'code', 'content': code_content})
                else:
                    # 普通表格
                    table_content = self.parse_table(elem)
                    if table_content:
                        elements.append({'type': 'table', 'content': table_content})
                return elements

            # 图片
            if elem.name == 'img':
                img_url = elem.get('src')
                if img_url and not img_url.startswith('data:'):
                    elements.append({
                        'type': 'image',
                        'url': img_url,
                        'alt': elem.get('alt', '图片')
                    })
                return elements

            # 水平线
            if elem.name == 'hr':
                elements.append({'type': 'hr'})
                return elements

            # 递归处理子元素
            if hasattr(elem, 'children'):
                for child in elem.children:
                    elements.extend(self.parse_element_recursive(child))

        return elements

    def extract_code_from_highlighter(self, elem):
        """从语法高亮容器中提取代码（div形式）"""
        code_lines = []

        # 查找所有行
        for line in elem.find_all('div', class_=re.compile(r'line\s+')):
            line_parts = []
            for code in line.find_all('code'):
                text = code.get_text()
                if text:
                    line_parts.append(text)

            if line_parts:
                line = ''.join(line_parts)
                cleaned = re.sub(r'^\d+\s*', '', line)
                if cleaned:
                    code_lines.append(cleaned)
            else:
                text = line.get_text(strip=True)
                if text:
                    code_lines.append(text)

        if code_lines:
            return '\n'.join(code_lines)

        return elem.get_text().strip()

    def extract_code_from_table(self, table_elem):
        """从表格中提取代码（看雪论坛的代码块通常用表格展示）"""
        code_lines = []

        # 方法1：查找所有 line div（看雪论坛的代码行）
        for line_div in table_elem.find_all('div', class_=re.compile(r'line\s+')):
            # 获取该行的所有code标签内容
            line_parts = []
            for code in line_div.find_all('code'):
                text = code.get_text()
                if text:
                    line_parts.append(text)

            if line_parts:
                # 组合成一行
                line = ''.join(line_parts)
                # 移除行号（如果有）
                cleaned = re.sub(r'^\d+\s*', '', line)
                if cleaned:
                    code_lines.append(cleaned)
            else:
                # 如果没有code标签，直接获取文本
                text = line_div.get_text()
                cleaned = re.sub(r'^\d+\s*', '', text)
                if cleaned.strip():
                    code_lines.append(cleaned.strip())

        if code_lines:
            return '\n'.join(code_lines)

        # 方法2：如果上面的方法没找到，尝试从td中提取
        for td in table_elem.find_all('td'):
            # 查找所有line div
            for line_div in td.find_all('div', class_=re.compile(r'line\s+')):
                text = line_div.get_text()
                cleaned = re.sub(r'^\d+\s*', '', text)
                if cleaned.strip():
                    code_lines.append(cleaned.strip())

        if code_lines:
            return '\n'.join(code_lines)

        # 方法3：备用 - 直接获取所有文本，尝试按行分割
        all_text = table_elem.get_text()
        if all_text.strip():
            # 尝试按换行符分割
            raw_lines = all_text.split('\n')
            for line in raw_lines:
                cleaned = re.sub(r'^\d+\s*', '', line)
                if cleaned.strip():
                    code_lines.append(cleaned.strip())
            if code_lines:
                return '\n'.join(code_lines)

        return None

    def parse_table(self, elem):
        """解析表格"""
        rows = []
        for tr in elem.find_all('tr'):
            row = []
            for td in tr.find_all(['td', 'th']):
                text = td.get_text(strip=True)
                if text:
                    row.append(text)
            if row:
                rows.append(row)
        return rows

    def download_image(self, img_url, base_url):
        """下载图片"""
        if not img_url:
            return None

        full_url = urljoin(base_url, img_url)

        try:
            self.image_counter += 1
            parsed = urlparse(full_url)
            path = parsed.path
            ext = os.path.splitext(path)[1]
            if not ext or ext not in ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']:
                ext = '.png'

            filename = f"image_{self.image_counter:03d}{ext}"
            filepath = os.path.join(self.images_dir, filename)

            print(f"正在下载图片 {self.image_counter}: {full_url}")

            response = self.session.get(full_url, timeout=30)
            if response.status_code == 200:
                with open(filepath, 'wb') as f:
                    f.write(response.content)
                print(f"✅ 图片已保存")
                return os.path.join('images', filename)
            else:
                print(f"❌ 图片下载失败: {full_url}, 状态码: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ 下载图片出错: {full_url}, 错误: {str(e)}")
            return None

    def generate_markdown(self, title, elements, base_url):
        """生成Markdown文档 - 逐行构建"""
        md_lines = []

        # 添加文章标题
        md_lines.append(f"# {title}")
        md_lines.append(f"*爬取时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}*")
        md_lines.append("---")
        md_lines.append("")  # 空行

        for elem in elements:
            if elem['type'] == 'heading':
                level = elem.get('level', 2)
                md_lines.append(f"{'#' * level} {elem['content']}")
                md_lines.append("")  # 标题后空行

            elif elem['type'] == 'text':
                # 文本内容可能包含多行
                content = elem['content']
                for line in content.split('\n'):
                    if line.strip():
                        md_lines.append(line)
                    else:
                        md_lines.append("")
                md_lines.append("")  # 段落后空行

            elif elem['type'] == 'image':
                img_url = elem['url']
                if img_url:
                    local_path = self.download_image(img_url, base_url)
                    if local_path:
                        filename = os.path.basename(local_path)
                        md_lines.append(f"![[{filename}]]")
                    else:
                        md_lines.append(f"*[图片加载失败: {img_url}]*")
                    md_lines.append("")  # 图片后空行


            elif elem['type'] == 'code':
                # 代码块 - 使用Markdown代码块格式
                md_lines.append("```c")
                content = elem['content']
                # 按行分割，逐行添加
                for line in content.split('\n'):
                    md_lines.append(line)
                md_lines.append("```")
                md_lines.append("")  # 代码块后空行

            elif elem['type'] == 'inline_code':
                md_lines.append(f"`{elem['content']}`")

            elif elem['type'] == 'list_item':
                md_lines.append(f"- {elem['content']}")
                md_lines.append("")  # 列表项后空行

            elif elem['type'] == 'table':
                rows = elem['content']
                if rows:
                    # 表头
                    md_lines.append("| " + " | ".join(rows[0]) + " |")
                    md_lines.append("| " + " | ".join(["---"] * len(rows[0])) + " |")
                    # 表体
                    for row in rows[1:]:
                        md_lines.append("| " + " | ".join(row) + " |")
                md_lines.append("")  # 表格后空行

            elif elem['type'] == 'hr':
                md_lines.append("---")
                md_lines.append("")  # 分割线后空行

        # 返回用换行符连接的字符串
        return '\n'.join(md_lines)

    def save_markdown(self, filename, content):
        """保存Markdown文件 - 逐行写入"""
        filepath = os.path.join(self.output_dir, filename)
        with open(filepath, 'w', encoding='utf-8') as f:
            # 按行分割，逐行写入
            lines = content.split('\n')
            for line in lines:
                f.write(line + '\n')
        print(f"📄 Markdown文档已保存: {filepath}")
        return filepath

    def crawl(self, url):
        """完整的爬取流程"""
        try:
            html = self.fetch_article(url)
            soup = BeautifulSoup(html, 'html.parser')

            # 获取标题
            title = soup.find('title')
            title = title.text.strip() if title else "未命名文章"
            if "安全验证" in title:
                title = "看雪论坛文章"

            # 提取所有内容
            elements = self.extract_all_content(soup)
            print(f"📊 解析到 {len(elements)} 个内容元素")

            # 统计内容类型
            type_count = {}
            for elem in elements:
                t = elem['type']
                type_count[t] = type_count.get(t, 0) + 1
            print(f"📈 内容统计: {type_count}")

            # 生成Markdown
            md_content = self.generate_markdown(title, elements, url)

            # 保存
            safe_title = re.sub(r'[<>:"/\\|?*]', '_', title)
            filename = f"{safe_title}.md"
            self.save_markdown(filename, md_content)

            print(f"\n🎉 爬取完成！")
            print(f"📁 输出目录: {self.output_dir}")
            print(f"🖼️  图片数量: {self.image_counter}")

            return self.output_dir

        except Exception as e:
            print(f"❌ 爬取出错: {str(e)}")
            import traceback
            traceback.print_exc()
            return None


# 使用示例
if __name__ == "__main__":
    import sys

    url = "https://bbs.kanxue.com/thread-285201-1.htm"

    # 获取用户输入的URL
    if len(sys.argv) > 1:
        url = sys.argv[1]
    cookies = {
        "cookie":
            "__jsluid_s=c97bf5d9ec829bbdf356a0e46c0cdf06; __snaker__id=F64ceAiiUVkkV8j5; bbs_sid=8paulkpk43qmiqtbdu35qdfm7s; passport_sid=6a35fa4bf2d1f; passport_token=AZ6MlGGl2fRXKTW7_2BALTksUOd_2BepUmQYf7xE2ZJzTv9HfNTPL_2Bs4QgrPvVT8btSsRGWokCzESkO8LBiHz5ijZKdkvR71Be_2BK6t5L76C99uF9pvdsOP7uBtQRPVA_3D; gdxidpyhxdE=ExnuAZhL7TdUpOVVbSQJE235NXZ7Y1ESD%2BZxBa9Qjd0Bvqu5xo%2BZllfHYbClXzECu4dxYcmMZdA%2BzTg1qP2BviwCAROGUCECiyxK%2FPq9lUi%5CXKp%2FNPz12%2FocigolZ3wvDcSRqdu5eRYfE5Dj9idhS%2FzMTVomwW18BI4QqXWpcIBmiRYD%3A1781927075532; Hm_lvt_820e73ad7ccba42be0e5b528c537e327=1781927677; HMACCOUNT=AD8D6EA514362139; Hm_lpvt_820e73ad7ccba42be0e5b528c537e327=1781927703; _ga_S08TVRVS7D=GS2.1.s1781927677$o1$g1$t1781927707$j30$l0$h0; _gid=GA1.2.1737556867.1781927708; _ga=GA1.1.1525314618.1776084629; _ga_WG3E345FRQ=GS2.1.s1781926172$o4$g1$t1781927980$j59$l0$h0"
    }
    spider = KanXueSpider(cookies)
    spider.crawl(url)