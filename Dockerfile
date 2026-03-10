# Python 3.11 슬림 이미지 사용 (필요에 따라 버전 변경 가능)
FROM python:3.11-slim

# 작업 디렉토리 설정
WORKDIR /workspace

# 필요한 패키지 복사 및 설치
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 애플리케이션 코드 복사
# 프로젝트 루트의 app 폴더를 컨테이너 내부의 app 폴더로 복사
COPY ./app ./app

# FastAPI 포트 노출
EXPOSE 8000

# 컨테이너 실행 시 uvicorn 서버 구동
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
