from fastapi import FastAPI

app = FastAPI() 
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