#pokemon_classifier.py

#How this works
#Uses a pretrained CNN model (MobileNetV2) from TensorFlow / Kerasn and reads 
#the Pokemon lookup text file to give names to the image files used 
# for classification. Also reads all known sprite images from 
# folder PokemonData/red-blue (1.png - 151.png) and converts each sprite into a vector
# and prompts for an image filename that gets loaded in and converts that image 
# into an embedding vector. Then the program compares the uploaded image to all known sprites
# and returns the closest Pokemon match

#os functions, numeric/array functions, image hanlding with Pillow library,
#tensorflow, keras, and MobileNetV2 for machine learning and pretrained CNN access
#https://www.tensorflow.org/api_docs/python/tf/keras/applications/MobileNetV2
import os
import numpy as np
from PIL import Image
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from flask import Flask, request, jsonify
from flask_cors import CORS

#setting up where the lookup file and psrites are kept and set the 
# image size because sprites will get resized because MobileNetV2 
# uses 224x224 input
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LOOKUP_FILE = os.path.join(BASE_DIR, "PokemonData", "PokemonLookup.txt")
SPRITES_DIR = os.path.join(BASE_DIR, "PokemonData")
IMAGE_SIZE = (224, 224)

#Creates a pretrained image AI model that takes a resized picture and turns it into numbers describing what it looks like
# imagenet trained already, remove final guess (using model features only), compress to a single vector, and  set color to rgb
model = MobileNetV2(weights="imagenet", include_top=False, pooling="avg", input_shape=(IMAGE_SIZE[0], IMAGE_SIZE[1], 3))

#take the pokemon image, run through the AI and one feature vector using the pretrained CNN  
def getPokemonImagePredictionEmbedding(img):
    #pokeImage = Image.open(inputPokemonImagePath).convert("RGB")
    pokeImage = img.convert("RGB")
    pokeImage = pokeImage.resize(IMAGE_SIZE)
    pokeImageArray = np.array(pokeImage, dtype=np.float32)

    #prepare image for AI
    pokeImageArray = np.expand_dims(pokeImageArray, axis=0)
    pokeImageArray = preprocess_input(pokeImageArray)

    embedding = model.predict(pokeImageArray)

    #embedding shape will be (1, feature_count) and we return just the first row
    return embedding[0]

#This is build to get the embedding for each pokemon in the dataset
def getDataSetImagePredictionEmbedding(inputPokemonImagePath):
    pokeImage = Image.open(inputPokemonImagePath).convert("RGB")
    pokeImage = pokeImage.resize(IMAGE_SIZE)
    pokeImageArray = np.array(pokeImage, dtype=np.float32)

    #prepare image for AI
    pokeImageArray = np.expand_dims(pokeImageArray, axis=0)
    pokeImageArray = preprocess_input(pokeImageArray)

    embedding = model.predict(pokeImageArray)

    #embedding shape will be (1, feature_count) and we return just the first row
    return embedding[0]

#compare image vectors helper
def compareImageVectors(imgVector1, imgVector2):
    num = np.dot(imgVector1, imgVector2)
    den = np.linalg.norm(imgVector1) * np.linalg.norm(imgVector2)
    if den == 0: return 0.0
    else: return num / den

#goes through every pokemon image, convert to numbers, creates list
#uses pokedex above to reference so we can change the numbered images into lookup information
def createPokemonSpriteDatabase(pokemonSpritesDirectoryPath):
    pokemonDatabase = []
    number = 0

    #loop through files, add each number to a list
    for game in os.listdir(pokemonSpritesDirectoryPath):
        gamePath = os.path.join(pokemonSpritesDirectoryPath, game) #join the current path to each game
        for filename in os.listdir(gamePath):
            number += 1
                
            #extract number, filename, path, and embedding from the file. path and embedding makes each entry unique
            if not filename.lower().endswith(".png"): continue #only PNG files
            filenameWithoutExtension = os.path.splitext(filename)[0]
            if not filenameWithoutExtension.isdigit(): continue #must be part of our correct dataset
            pokedexNumber = filenameWithoutExtension.zfill(3)   #make always 3 digit like 000-151
            curPokemonFullImagePath = os.path.join(gamePath, filename)

            try:
                embedding = getDataSetImagePredictionEmbedding(curPokemonFullImagePath)
            except Exception as e:
                print(f"Could not process {filename}: {e}")
                continue

            pokemonDatabase.append({
                "dex_number": pokedexNumber,
                "filename": filename,
                "path": curPokemonFullImagePath,
                "embedding": embedding
            })

            print(f"processed {number} images")
    return pokemonDatabase

#takes the uploaded image, pokemon database, and returns prediction as database record
#Finds the known sprite most similar to the uploaded image
def predictPokemonAsRecord(img, pokemonDatabase):
    uploadedPokemonImageEmbedding = getPokemonImagePredictionEmbedding(img)
    bestPokemonRecord = None
    bestScore = -999999.0

    #search for the best
    for record in pokemonDatabase:
        score = compareImageVectors(uploadedPokemonImageEmbedding, record["embedding"])
        if score > bestScore:
            bestScore = score
            bestPokemonRecord = record

    return {
        "dex_number": bestPokemonRecord["dex_number"],
        "similarity_score": float(bestScore)
    }

#for use with user interface integration
def predictPokemonAsPokemonNumber(pokemonImagePath, pokemonDatabase):
    return int( predictPokemonAsRecord(pokemonImagePath, pokemonDatabase)['dex_number'])

#setup the api entrypoint
app = Flask(__name__)
CORS(app)
spriteDatabase = createPokemonSpriteDatabase(SPRITES_DIR)

@app.route("/predict", methods=["POST"])
def predict():
    img = Image.open(request.files["img"])
    prediction = predictPokemonAsPokemonNumber(img, spriteDatabase)
    return jsonify({ "result": prediction })

if __name__ == "__main__":
    #main()
    app.run(port=5000)
