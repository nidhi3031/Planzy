from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI() 

app.add_middleware(
    CORSMiddleware,
    allow_origins= [
         "http://localhost:5173",
          "http://127.0.0.1:5173"
    ],
    allow_credentials= True,
    allow_methods=["*"],
    allow_headers=["*"]
)

class OutingRequest(BaseModel): 
    location:str
    activity:str
    date:str
    time:str
    startTime:str | None = None
    travelTime:str # compulasory field
    budget:str | None = None # Optional field for budget
    company:str | None = None
    outingDuration:str | None = None
    groupSize:int | None = None


@app.post("/outings/preview")
def preview_outing(outing:OutingRequest):
    return{
        "message": "Outing details received successfully",
        "outing": outing
    }

@app.get("/places")
def  get_places(): 
    return{
        "places" : ["cafe", "Park", "Restaurant"]
    }

@app.get("/places/{place_id}")
def get_place(place_id: int) :
    return{
        "place_id": place_id,
        "name": "cafe"
    }

# query parameter:- imagine user searches in planzy 1. city: pune 2: category: cafe 

@app.get("/search")
def search_places(city:str, category:str):
    return{
        "message" : "Places Found",
        "city": city,
        "category": category
    }