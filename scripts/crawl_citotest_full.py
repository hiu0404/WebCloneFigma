import os
import csv
import json
import re
import urllib.request
import ssl
import gzip
from pathlib import Path

# Paths
ROOT = Path(__file__).resolve().parents[1]
IMG_DIR = ROOT / "public" / "assetsFull" / "citotest"
IMG_DIR.mkdir(parents=True, exist_ok=True)

CSV_FILE = ROOT / "citotest-news-inventory.csv"
SOURCES_JSON = ROOT / "server" / "data" / "citotest-sources.json"
READY_JSON = ROOT / "server" / "data" / "citotest-news-ready.json"

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def fetch_url(url):
    req = urllib.request.Request(url, headers={
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    })
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=25) as resp:
            data = resp.read()
            if data[:2] == b'\x1f\x8b':
                data = gzip.decompress(data)
            return data.decode('utf-8', errors='ignore')
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return None

def download_image(img_url, filename):
    local_path = IMG_DIR / filename
    if local_path.exists() and local_path.stat().st_size > 0:
        return f"/assetsFull/citotest/{filename}"
    try:
        req = urllib.request.Request(img_url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        with urllib.request.urlopen(req, context=ctx, timeout=25) as resp:
            data = resp.read()
            with open(local_path, "wb") as f:
                f.write(data)
        print(f"Downloaded image: {filename} ({len(data)} bytes)")
        return f"/assetsFull/citotest/{filename}"
    except Exception as e:
        print(f"Error downloading {img_url}: {e}")
        return img_url

def clean(text):
    return re.sub(r'\s+', ' ', text or '').strip()

# Load scraped raw data
RAW_FILE = ROOT / "scripts" / "citotest_scraped_raw.json"
with open(RAW_FILE, "r", encoding="utf-8") as f:
    raw_articles = json.load(f)

# Metadata mappings and Vietnamese localizations
metadata_map = [
    {
        "id": "citotest-medica-2026",
        "slug": "citotest-thu-moi-tham-du-trien-lam-medica-2026-duc",
        "title_vi": "Citotest gửi thư mời tham dự Triển lãm Y tế Quốc tế MEDICA 2026 tại Đức",
        "category": "Sự kiện",
        "excerpt": "Citotest trân trọng kính mời đối tác và khách hàng ghé thăm gian hàng mới tại Hội trường 1 (Hall 1, Gian G53-1) tại Triển lãm MEDICA 2026 với diện mạo thương hiệu nâng cấp và nhiều dòng sản phẩm mới.",
        "content_vi": (
            "Citotest Scientific Co., Ltd trân trọng gửi lời mời đến quý đối tác, chuyên gia y tế và khách hàng trên toàn thế giới ghé thăm gian hàng của Citotest tại Triển lãm Y tế Quốc tế MEDICA 2026 diễn ra tại Düsseldorf, CHLB Đức.\n\n"
            "Tại kỳ triển lãm năm nay, Citotest hiện diện tại vị trí mới: Hội trường 1 (Hall 1), Gian hàng G53-1. Khách tham quan sẽ có cơ hội trải nghiệm trực tiếp bộ nhận diện thương hiệu nâng cấp của Citotest cùng hàng loạt sản phẩm vật tư tiêu hao, lam kính vi phẫu (Microscope Slides), lamen (Cover Glass) và thiết bị phục vụ giải phẫu bệnh, tế bào học mới nhất.\n\n"
            "Đội ngũ chuyên gia và kỹ thuật viên của Citotest sẽ trực tiếp đón tiếp, giới thiệu và thảo luận về các giải pháp tối ưu cho phòng xét nghiệm giải phẫu bệnh và nghiên cứu sinh học.\n\n"
            "Thông tin chi tiết gian hàng:\n"
            "- Sự kiện: MEDICA 2026\n"
            "- Địa điểm: Messe Düsseldorf, Düsseldorf, CHLB Đức\n"
            "- Vị trí: Hall 1, Booth G53-1\n"
            "- Thời gian công bố: 04/11/2026"
        ),
        "relatedProductUrl": "/san-pham",
        "featured": True
    },
    {
        "id": "citotest-medical-fair-china-2024",
        "slug": "citotest-tham-du-trien-lam-medical-fair-china-2024",
        "title_vi": "Citotest tham gia Triển lãm Thiết bị Y tế Medical Fair China 2024",
        "category": "Sự kiện",
        "excerpt": "Citotest góp mặt tại Medical Fair China 2024 từ ngày 21-23/08/2024 tại gian hàng G12, trưng bày các dòng sản phẩm lam kính, tiêu bản và vật tư tiêu hao phòng xét nghiệm.",
        "content_vi": (
            "Triển lãm Medical Fair China 2024 chính thức diễn ra từ ngày 21 đến 23 tháng 08 năm 2024. Đây là một trong những sự kiện thường niên quan trọng thuộc hệ sinh thái triển lãm y tế quốc tế MEDICA tại khu vực châu Á.\n\n"
            "Tại sự kiện này, Citotest Scientific tham gia trưng bày tại Gian hàng G12, giới thiệu danh mục sản phẩm chủ lực bao gồm:\n"
            "- Lam kính hiển vi chất lượng cao (Microscope Slides) với các bề mặt xử lý tích điện dương, silane, men màu.\n"
            "- Lamen phủ tiêu bản (Cover Glass) độ trong suốt tối ưu.\n"
            "- Dụng cụ chứa mẫu, block đúc mô và vật tư sinh thiết phục vụ giải phẫu bệnh.\n\n"
            "Citotest trân trọng đón tiếp các chuyên gia, đại lý và đối tác ghé thăm trao đổi hợp tác tại Gian hàng G12."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-analytica-china-2024",
        "slug": "citotest-gioi-thieu-giai-phap-tai-analytica-china-2024",
        "title_vi": "Citotest giới thiệu giải pháp phòng lab tại Triển lãm Analytica China 2024",
        "category": "Sự kiện",
        "excerpt": "Citotest tham gia Triển lãm Quốc tế về Công nghệ Phòng thí nghiệm và Phân tích Analytica China 2024 từ 18-20/11/2024 tại gian hàng N3.3666.",
        "content_vi": (
            "Analytica China 2024 - Triển lãm thương mại quốc tế hàng đầu về công nghệ phân tích, chẩn đoán trong phòng thí nghiệm và công nghệ sinh học tại Trung Quốc - diễn ra từ ngày 18 đến 20 tháng 11 năm 2024.\n\n"
            "Citotest tham gia trưng bày tại Gian hàng N3.3666, mang đến những cải tiến mới nhất về:\n"
            "- Vật tư kính hiển vi, tiêu bản tế bào và giải phẫu bệnh.\n"
            "- Ống nghiệm vi sinh, cryovial và hộp lưu trữ mẫu sinh học đông sâu.\n"
            "- Dụng cụ hỗ trợ thao tác sinh học phân tử và hóa mô miễn dịch.\n\n"
            "Sự kiện quy tụ hàng ngàn nhà khoa học và doanh nghiệp trong ngành chẩn đoán, là dịp để Citotest kết nối sâu rộng với chuỗi cung ứng toàn cầu."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-medica-germany-2024",
        "slug": "citotest-tham-gia-medica-germany-2024-dusseldorf",
        "title_vi": "Citotest tham gia Triển lãm Y tế Toàn cầu MEDICA 2024 tại Düsseldorf, Đức",
        "category": "Sự kiện",
        "excerpt": "Từ ngày 11 đến 14/11/2024, Citotest hội ngộ cùng hơn 5.300 doanh nghiệp tại MEDICA 2024 Düsseldorf - hội chợ B2B y tế lớn nhất thế giới.",
        "content_vi": (
            "Từ ngày 11 đến 14 tháng 11 năm 2024, MEDICA - triển lãm thương mại B2B y tế quy mô lớn nhất thế giới - tiếp tục quy tụ các chuyên gia hàng đầu từ khắp nơi tại thành phố Düsseldorf, CHLB Đức.\n\n"
            "Với hơn 5.300 đơn vị trưng bày đến từ gần 70 quốc gia và hơn 83.000 khách tham quan chuyên ngành, MEDICA là điểm hẹn giao thương số 1 cho các giải pháp chẩn đoán hình ảnh, xét nghiệm y khoa, công nghệ chẩn đoán và vật tư tiêu hao y tế.\n\n"
            "Tại MEDICA 2024, Citotest giới thiệu hệ sinh thái toàn diện dành cho phòng xét nghiệm giải phẫu bệnh hiện đại: từ lam kính nạp tự động tương thích máy in mã vạch, lamen chuyên dụng cho máy dán lam tự động, đến các hệ thống lưu trữ mẫu tiêu chuẩn quốc tế."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": True
    },
    {
        "id": "citotest-medical-fair-asia-2024",
        "slug": "citotest-tham-du-medical-fair-asia-2024-singapore",
        "title_vi": "Citotest tham dự Triển lãm Medical Fair Asia 2024 tại Marina Bay Sands, Singapore",
        "category": "Sự kiện",
        "excerpt": "Citotest góp mặt tại Medical Fair Asia 2024 diễn ra từ ngày 11-13/09/2024 tại Singapore, mở rộng mạng lưới phân phối vật tư tiêu hao giải phẫu bệnh tại Đông Nam Á.",
        "content_vi": (
            "Medical Fair Asia 2024 diễn ra từ ngày 11 đến 13 tháng 09 năm 2024 tại Trung tâm Triển lãm & Hội nghị Marina Bay Sands, Singapore. Trải qua gần 25 năm phát triển, đây là hội chợ thương mại uy tín và lâu đời nhất của ngành y tế và chăm sóc sức khỏe tại khu vực Đông Nam Á.\n\n"
            "Với khẩu hiệu 'Better Networking - Better Meetings - Better Business', sự kiện kết nối các nhà sản xuất MedTech hàng đầu thế giới với các đơn vị bệnh viện, viện nghiên cứu và nhà phân phối trong khu vực ASEAN.\n\n"
            "Citotest đem tới triển lãm các dòng sản phẩm tiêu chuẩn quốc tế ISO 13485 và CE-IVD, sẵn sàng hợp tác cùng các đối tác phân phối thiết bị và vật tư y tế tại khu vực Châu Á - Thái Bình Dương."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-adlm-2024-chicago",
        "slug": "citotest-tham-du-hoi-nghi-trien-lam-adlm-2024-chicago-my",
        "title_vi": "Citotest tham dự Hội nghị & Triển lãm Y học Xét nghiệm ADLM 2024 tại Chicago, Hoa Kỳ",
        "category": "Sự kiện",
        "excerpt": "Citotest góp mặt tại ADLM 2024 (tiền thân là AACC) tại Trung tâm Hội nghị McCormick Place, Chicago từ 30/07 đến 01/08/2024 tại Gian hàng 859.",
        "content_vi": (
            "Hội nghị & Triển lãm Y học Xét nghiệm Toàn cầu ADLM 2024 (trước đây là Hội nghị Thường niên AACC & Triển lãm Phòng khám Lâm sàng) diễn ra từ ngày 30/07 đến 01/08/2024 tại McCormick Place Convention Center, Chicago, IL, Hoa Kỳ.\n\n"
            "ADLM là sự kiện học thuật và công nghệ lớn nhất thế giới trong lĩnh vực y học xét nghiệm, hóa sinh lâm sàng, chẩn đoán phân tử và quản lý phòng lab, quy tụ hơn 900 đơn vị trưng bày và hơn 200 sản phẩm đột phá mới.\n\n"
            "Citotest Scientific tham gia tại Gian hàng số 859 (Booth No: 859), giới thiệu những tiêu chuẩn kiểm soát chất lượng khắt khe trên các sản phẩm lam kính, lamen và dụng cụ chẩn đoán sinh học phục vụ thị trường Bắc Mỹ và toàn cầu."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-fime-2024-florida",
        "slug": "citotest-tham-du-fime-2024-florida-hoa-ky",
        "title_vi": "Citotest tham gia Triển lãm Y tế FIME 2024 tại Florida, Hoa Kỳ",
        "category": "Sự kiện",
        "excerpt": "Citotest tham gia FIME 2024 - triển lãm y tế lớn nhất châu Mỹ - diễn ra từ 19-21/06/2024 tại Trung tâm Hội nghị Miami Beach, Florida, Hoa Kỳ.",
        "content_vi": (
            "Từ ngày 19 đến 21 tháng 06 năm 2024, Triển lãm Thương mại Y tế Quốc tế FIME 2024 - sự kiện y tế hàng đầu của toàn bộ khu vực Châu Mỹ - đã diễn ra tại Trung tâm Hội nghị Miami Beach, Florida, Hoa Kỳ.\n\n"
            "FIME là cầu nối kết nối chuỗi cung ứng sản phẩm y tế toàn cầu với các thị trường Bắc Mỹ, Trung Mỹ và Nam Mỹ. Tại sự kiện này, Citotest đã tiếp đón hàng trăm đối tác thương mại, giới thiệu năng lực sản xuất khép kín quy mô lớn với các nhà máy hiện đại tại Hải Môn và Trấn Giang.\n\n"
            "Các sản phẩm tiêu biểu bao gồm lam kính chuyên dụng giải phẫu bệnh, vật tư vi sinh, dụng cụ tiêu hao phòng thí nghiệm đạt chứng nhận chất lượng quốc tế."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-medica-2023",
        "slug": "citotest-tham-du-trien-lam-medica-2023-duc",
        "title_vi": "Citotest công bố tham dự Triển lãm Y tế Quốc tế MEDICA 2023",
        "category": "Sự kiện",
        "excerpt": "Citotest tham dự hội chợ y tế MEDICA 2023 diễn ra từ 13-16/11/2023 tại Trung tâm Hội chợ Triển lãm Messe Düsseldorf, CHLB Đức.",
        "content_vi": (
            "Citotest Scientific Co., Ltd công bố tham dự Triển lãm Y tế Quốc tế MEDICA 2023 tại Messe Düsseldorf, CHLB Đức từ ngày 13 đến 16 tháng 11 năm 2023.\n\n"
            "MEDICA là diễn đàn thương mại hàng đầu thế giới về công nghệ y tế và vật tư tiêu hao y tế. Citotest tiếp tục mang đến những giải pháp tiêu biểu phục vụ chẩn đoán mô học, tế bào học và thiết bị phòng xét nghiệm, khẳng định vị thế thương hiệu sản xuất vật tư tiêu hao tiêu chuẩn cao được tin cậy tại hơn 100 quốc gia."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-medlab-asia-2023",
        "slug": "citotest-tham-du-medlab-asia-2023-bangkok",
        "title_vi": "Citotest tham gia Triển lãm Medlab Asia 2023 tại Bangkok, Thái Lan",
        "category": "Sự kiện",
        "excerpt": "Citotest gặp gỡ đối tác ngành xét nghiệm y khoa khu vực ASEAN tại Triển lãm Medlab Asia 2023 (16-18/08/2023) tại Trung tâm IMPACT Bangkok, Gian hàng H6-A33.",
        "content_vi": (
            "Triển lãm Medlab Asia 2023 diễn ra từ ngày 16 đến 18 tháng 08 năm 2023 tại Trung tâm Triển lãm IMPACT, Bangkok, Thái Lan. Đây là triển lãm chuyên ngành y học xét nghiệm và chăm sóc sức khỏe có tầm ảnh hưởng lớn nhất tại khu vực Đông Nam Á.\n\n"
            "Citotest đã đón tiếp khách tham quan và đối tác tại Gian hàng H6, A33. Đội ngũ Citotest đã chia sẻ chi tiết về các giải pháp tối ưu chi phí nhưng vẫn đảm bảo độ chính xác cao trong chẩn đoán giải phẫu bệnh và xét nghiệm lâm sàng."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-analytica-china-2023",
        "slug": "citotest-tham-du-analytica-china-2023-thuong-hai",
        "title_vi": "Citotest tham gia Triển lãm Quốc tế Analytica China 2023 tại Thượng Hải",
        "category": "Sự kiện",
        "excerpt": "Citotest tham gia Triển lãm Quốc tế về Công nghệ Phòng thí nghiệm Analytica China 2023 từ 11-13/07/2023 tại Trung tâm Triển lãm NECC Thượng Hải, Gian hàng H8.2 - C101.",
        "content_vi": (
            "Analytica China 2023 - Triển lãm thương mại quốc tế về công nghệ phòng thí nghiệm, thiết bị phân tích và công nghệ sinh học tại Trung Quốc - diễn ra từ ngày 11 đến 13 tháng 07 năm 2023 tại Trung tâm Hội nghị và Triển lãm Quốc gia (NECC) Thượng Hải.\n\n"
            "Citotest hiện diện tại Gian hàng H8.2, C101, giới thiệu danh mục toàn diện các sản phẩm thủy tinh phòng lab, lam kính vi phẫu, vật tư nhựa chuyên dụng cho nuôi cấy tế bào và vi sinh học."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-us-aacc-2023",
        "slug": "citotest-tham-du-trien-lam-aacc-2023-hoa-ky",
        "title_vi": "Citotest tham gia Triển lãm Y học Lâm sàng AACC 2023 tại California, Hoa Kỳ",
        "category": "Sự kiện",
        "excerpt": "Citotest hiện diện tại Triển lãm AACC 2023 từ 25-27/07/2023 tại Trung tâm Hội nghị Anaheim, California, Hoa Kỳ tại Gian hàng C2197.",
        "content_vi": (
            "Hội nghị Thường niên & Triển lãm Y học Xét nghiệm Lâm sàng AACC 2023 diễn ra từ ngày 25 đến 27 tháng 07 năm 2023 tại Trung tâm Hội nghị Anaheim, bang California, Hoa Kỳ.\n\n"
            "Citotest Scientific Co., Ltd đã tham gia triển lãm tại Gian hàng số C2197 (Booth No: C2197), giới thiệu các dòng sản phẩm chất lượng cao phục vụ các trung tâm chẩn đoán và nghiên cứu y sinh hàng đầu tại Hoa Kỳ."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-hospitalar-may-2023",
        "slug": "citotest-tham-du-trien-lam-hospitalar-2023-brazil",
        "title_vi": "Citotest tham dự Hội chợ Thương mại Y tế Hospitalar 2023 tại Brazil",
        "category": "Sự kiện",
        "excerpt": "Citotest tham gia Triển lãm Hospitalar 2023 từ 23-26/05/2023 tại Trung tâm Triển lãm São Paulo Expo, Brazil, mở rộng kết nối y tế tại Nam Mỹ.",
        "content_vi": (
            "Triển lãm Thương mại Y tế Quốc tế Hospitalar 2023 - sự kiện y tế hàng đầu tại Nam Mỹ - diễn ra từ ngày 23 đến 26 tháng 05 năm 2023 tại São Paulo Expo, Brazil.\n\n"
            "Hospitalar quy tụ các nhà cung cấp trang thiết bị, vật tư y tế và giải pháp bệnh viện uy tín nhất từ khắp các châu lục. Citotest Scientific đã giới thiệu danh mục vật tư giải phẫu bệnh đạt chuẩn CE và ISO, đáp ứng nhu cầu tăng trưởng mạnh mẽ của thị trường y tế Nam Mỹ."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-cmef-shanghai-2023",
        "slug": "citotest-tham-gia-trien-lam-cmef-2023-thuong-hai",
        "title_vi": "Citotest đón tiếp khách hàng tại Triển lãm CMEF 2023 tại Thượng Hải",
        "category": "Sự kiện",
        "excerpt": "Citotest chào đón quý khách hàng và đối tác tại Gian hàng 6.1L23 tại Hội chợ Trang thiết bị Y tế Quốc tế Trung Quốc (CMEF 2023) từ 14-17/05/2023.",
        "content_vi": (
            "Hội chợ Trang thiết bị Y tế Quốc tế Trung Quốc (CMEF 2023) lần thứ 87 diễn ra từ ngày 14 đến 17 tháng 05 năm 2023 tại Trung tâm Triển lãm và Hội nghị Quốc gia Thượng Hải (NECC).\n\n"
            "Citotest Scientific Co., Ltd đã chuẩn bị chu đáo để đón tiếp đối tác và quý khách hàng tại Gian hàng số 6.1L23. Gian hàng trưng bày đầy đủ các dòng vật tư tiêu hao y tế chất lượng cao, các bước chuẩn bị mẫu và dụng cụ xét nghiệm phục vụ mạng lưới bệnh viện trên toàn cầu."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-labvolution-2023",
        "slug": "citotest-tham-gia-trien-lam-labvolution-2023-duc",
        "title_vi": "Citotest tham gia Triển lãm Công nghệ Phòng Lab LABVOLUTION 2023 tại Đức",
        "category": "Sự kiện",
        "excerpt": "Citotest tham gia Triển lãm LABVOLUTION 2023 diễn ra từ ngày 09-11/05/2023 tại Hannover, CHLB Đức, chuyên ngành công nghệ phòng thí nghiệm thông minh.",
        "content_vi": (
            "Triển lãm LABVOLUTION 2023 diễn ra từ ngày 09 đến 11 tháng 05 năm 2023 tại thành phố Hannover, CHLB Đức. Đây là sự kiện triển lãm hàng đầu châu Âu tập trung vào các giải pháp công nghệ phòng thí nghiệm hiện đại, số hóa và tự động hóa trong nghiên cứu và y tế.\n\n"
            "Citotest tham gia triển lãm, mang đến các dòng sản phẩm lam kính tương thích hệ thống in tự động, dụng cụ thủy tinh chính xác và vật tư nhựa phòng lab chuẩn hóa cho các viện nghiên cứu tại Châu Âu."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-hospitalar-27th-edition",
        "slug": "citotest-tham-gia-ky-trien-lam-hospitalar-lan-thu-27",
        "title_vi": "Citotest công bố tham gia Triển lãm Y tế Hospitalar lần thứ 27 tại São Paulo, Brazil",
        "category": "Sự kiện",
        "excerpt": "Citotest chuẩn bị tham dự kỳ triển lãm Hospitalar lần thứ 27 tại São Paulo Expo từ ngày 23-26/05/2023, Gian hàng G270-3 với hơn 30 hội nghị khoa học đi kèm.",
        "content_vi": (
            "Citotest hoàn tất công tác chuẩn bị cho sự góp mặt tại Triển lãm Hospitalar lần thứ 27 diễn ra tại Trung tâm Triển lãm São Paulo Expo, Brazil từ ngày 23 đến 26 tháng 05 năm 2023.\n\n"
            "Gian hàng Citotest tại vị trí G270-3 là điểm hẹn giao lưu cùng các công ty y tế hàng đầu, trao đổi giải pháp kinh doanh và cập nhật thông tin y khoa qua hơn 30 diễn đàn và đấu trường nội dung chuyên đề trong khuôn khổ sự kiện."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-medlab-middle-east-2023",
        "slug": "citotest-tham-du-trien-lam-medlab-middle-east-2023-dubai",
        "title_vi": "Citotest tham dự Triển lãm Medlab Middle East 2023 tại Dubai",
        "category": "Sự kiện",
        "excerpt": "Citotest trở lại sàn triển lãm Medlab Middle East từ ngày 06-09/02/2023 tại Trung tâm Thương mại Thế giới Dubai (DWTC), Gian hàng Z1.H38.",
        "content_vi": (
            "Triển lãm Medlab Middle East 2023 - sự kiện xét nghiệm y khoa hàng đầu khu vực Trung Đông và Bắc Phi - diễn ra từ ngày 06 đến 09 tháng 02 năm 2023 tại Trung tâm Thương mại Thế giới Dubai (DWTC), Các Tiểu vương quốc Ả Rập Thống nhất (UAE).\n\n"
            "Với 4 ngày kết nối, học hỏi và thúc đẩy hợp tác, Citotest tham dự tại Gian hàng Z1.H38, đồng hành cùng khách hàng trong hành trình khám phá các sáng kiến vật tư phòng xét nghiệm tiên tiến."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-expomed-eurasia-2023",
        "slug": "citotest-tham-du-expomed-eurasia-2023-istanbul",
        "title_vi": "Citotest tham gia Triển lãm Y tế Quốc tế Expomed Eurasia 2023 tại Istanbul, Thổ Nhĩ Kỳ",
        "category": "Sự kiện",
        "excerpt": "Citotest tham dự triển lãm Expomed Eurasia lần thứ 29 tại Istanbul từ ngày 16-18/03/2023, kết nối cùng hơn 600 đơn vị y tế từ khắp thế giới.",
        "content_vi": (
            "Triển lãm Y tế Expomed Eurasia Hybrid+ lần thứ 29 đã diễn ra thành công tốt đẹp từ ngày 16 đến 18 tháng 03 năm 2023 tại thành phố Istanbul, Thổ Nhĩ Kỳ.\n\n"
            "Trải qua gần 30 năm phát triển, Expomed Eurasia là hội chợ thương mại y tế hàng đầu không chỉ của Thổ Nhĩ Kỳ mà còn của toàn bộ khu vực Á - Âu mở rộng. Kỳ triển lãm quy tụ hơn 600 đơn vị trưng bày và 24.000 lượt khách tham quan (trong đó có hơn 5.000 khách quốc tế).\n\n"
            "Citotest xin gửi lời cảm ơn chân thành đến tất cả các đối tác, khách hàng và ban tổ chức đã đồng hành cùng thương hiệu tại sự kiện ý nghĩa này."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    },
    {
        "id": "citotest-medica-2022-dusseldorf",
        "slug": "citotest-tham-gia-trien-lam-medica-2022-tai-duc",
        "title_vi": "Citotest tham gia Triển lãm MEDICA 2022 tại Messe Düsseldorf, Đức",
        "category": "Sự kiện",
        "excerpt": "Citotest chào đón khách tham quan tại Hội trường 7a / B12-4 tại Triển lãm Y tế Thế giới MEDICA 2022 từ ngày 14-17/11/2022 tại Düsseldorf, Đức.",
        "content_vi": (
            "Citotest Scientific Co., Ltd trân trọng chào đón quý đối tác và khách hàng ghé thăm gian hàng tại Triển lãm Y tế Quốc tế MEDICA 2022, diễn ra từ ngày 14 đến 17 tháng 11 năm 2022 tại Messe Düsseldorf, CHLB Đức.\n\n"
            "Tại sự kiện này, Citotest hiện diện tại Hội trường 7a, Gian hàng B12-4 (Hall 7a / B12-4), giới thiệu các thành tựu mới nhất trong sản xuất lam kính hiển vi, tiêu bản tế bào và hệ thống vật tư xét nghiệm mô bệnh học tiêu chuẩn cao."
        ),
        "relatedProductUrl": "/san-pham",
        "featured": False
    }
]

# Run processing
processed_sources = []
ready_articles = []
csv_rows = []

for idx, raw in enumerate(raw_articles):
    meta = metadata_map[idx]
    
    # Download images
    local_images = []
    for img_idx, img_url in enumerate(raw['images']):
        ext = os.path.splitext(img_url.split("?")[0])[1] or ".jpg"
        if not ext.startswith("."):
            ext = ".jpg"
        clean_name = f"{meta['id']}-{img_idx + 1}{ext}"
        local_img = download_image(img_url, clean_name)
        local_images.append(local_img)
    
    featured_img = local_images[0] if local_images else ""
    
    # Processed source record
    source_rec = {
        "index": raw['index'],
        "page": raw['page'],
        "id": meta['id'],
        "slug": meta['slug'],
        "title_original": raw['title'],
        "title_vi": meta['title_vi'],
        "category": meta['category'],
        "publishedAt": raw['publishedAt'],
        "views": raw['views'],
        "author": raw['author'],
        "sourceUrl": raw['url'],
        "original_images": raw['images'],
        "local_images": local_images,
        "featured_image": featured_img,
        "excerpt_vi": meta['excerpt'],
        "content_vi": meta['content_vi'],
        "raw_text": raw['full_text'],
        "paragraphs": raw['paragraphs']
    }
    processed_sources.append(source_rec)
    
    # News ready format (matches src/data/news.ts NewsArticle)
    # Generate timestamp for createdAt/updatedAt based on publishedAt
    date_parts = raw['publishedAt'].split('-')
    if len(date_parts) == 3:
        # approximate timestamp in ms
        import datetime
        dt = datetime.datetime(int(date_parts[0]), int(date_parts[1]), int(date_parts[2]), 12, 0, 0)
        ts = int(dt.timestamp() * 1000)
    else:
        ts = 1783468800000
        
    ready_art = {
        "id": meta['id'],
        "slug": meta['slug'],
        "title": meta['title_vi'],
        "category": meta['category'],
        "excerpt": meta['excerpt'],
        "content": meta['content_vi'],
        "imageUrl": featured_img,
        "sourceUrl": raw['url'],
        "relatedProductUrl": meta['relatedProductUrl'],
        "linkUrl": "",
        "status": "published",
        "publishedAt": raw['publishedAt'],
        "featured": meta['featured'],
        "createdAt": ts,
        "updatedAt": ts
    }
    ready_articles.append(ready_art)
    
    # CSV row
    csv_rows.append({
        "Trang": raw['page'],
        "Ngày đăng": raw['publishedAt'],
        "Chủ đề (chuẩn hóa)": meta['category'],
        "Danh mục gốc": "Citotest News & Events",
        "Tiêu đề gốc": raw['title'],
        "Tiêu đề tiếng Việt": meta['title_vi'],
        "Tóm tắt": meta['excerpt'],
        "Ảnh đại diện": featured_img,
        "Số ảnh": len(local_images),
        "Liên kết": raw['url']
    })

# Write CSV with utf-8-sig for Excel compatibility
with open(CSV_FILE, "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=[
        "Trang", "Ngày đăng", "Chủ đề (chuẩn hóa)", "Danh mục gốc",
        "Tiêu đề gốc", "Tiêu đề tiếng Việt", "Tóm tắt", "Ảnh đại diện", "Số ảnh", "Liên kết"
    ])
    writer.writeheader()
    writer.writerows(csv_rows)
print(f"Saved CSV: {CSV_FILE}")

# Write SOURCES_JSON
with open(SOURCES_JSON, "w", encoding="utf-8") as f:
    json.dump(processed_sources, f, ensure_ascii=False, indent=2)
print(f"Saved Sources JSON: {SOURCES_JSON}")

# Write READY_JSON
with open(READY_JSON, "w", encoding="utf-8") as f:
    json.dump(ready_articles, f, ensure_ascii=False, indent=2)
print(f"Saved Ready JSON: {READY_JSON}")
