실행 명령어 (local)
python -m uvicorn app.main:app --reload

python -m uvicorn
→ uvicorn 서버 실행

app.main:app
→ app/main.py 파일 안의 app = FastAPI() 객체 실행

--reload
→ 코드 수정하면 서버 자동 재시작