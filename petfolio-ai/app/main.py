from fastapi import FastAPI

from app.routers.analyze import router as analyze_router
from app.routers.feedback import router as feedback_router
from app.routers.debug import router as debug_router

app = FastAPI(
    title="PetCare AI Server",
    root_path="/ai"
)
app.include_router(analyze_router, prefix="/analyze", tags=["Analyze"])
app.include_router(feedback_router, prefix="/feedback", tags=["Feedback"])
app.include_router(debug_router, prefix="/debug", tags=["Debug"])


@app.get("/")
def root():
    return {"message": "AI server is running"}


@app.get("/health")
def health():
    return {"status": "ok"}