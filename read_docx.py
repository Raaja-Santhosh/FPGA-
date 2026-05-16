import zipfile
import xml.etree.ElementTree as ET

def read_docx(file_path, out_path):
    try:
        doc = zipfile.ZipFile(file_path)
        content = doc.read('word/document.xml')
        tree = ET.XML(content)
        WORD_NAMESPACE = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
        PARA = WORD_NAMESPACE + 'p'
        TEXT = WORD_NAMESPACE + 't'
        paragraphs = []
        for p in tree.iter(PARA):
            texts = [node.text for node in p.iter(TEXT) if node.text]
            if texts:
                paragraphs.append(''.join(texts))
        
        with open(out_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(paragraphs))
    except Exception as e:
        with open(out_path, 'w', encoding='utf-8') as f:
            f.write(f"Error: {e}")

if __name__ == '__main__':
    read_docx(r"d:\fpga project\fpga_project_handoff.docx", r"d:\fpga project\extracted_docx.txt")
