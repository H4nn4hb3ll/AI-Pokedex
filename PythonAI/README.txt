Project 4 – Pokédex Image Classifier

Group Members:
Mike Minix - n00127264
Henry Perry - n01584973


Overview:
This builds a simple AI-based Pokédex that identifies Pokémon from an image.

The system uses a pretrained neural network to convert images into numerical data and compares that data to known Pokémon sprites. 
The closest match is returned as the predicted Pokémon.

How It Works:
1. Load Pokémon lookup file (Dex Number → Name)
2. Load all known Pokémon sprite images
3. Convert each sprite into a numeric embedding using a pretrained CNN
4. Accept an input image from the user
5. Convert the input image into an embedding
6. Compare it against all known Pokémon embeddings
7. Return the closest match


AI Model Used: MobileNetV2 (TensorFlow / Keras)
- Pretrained on ImageNet
- Used as a feature extractor
- Does NOT directly classify Pokémon
- Converts images into numerical vectors

Dataset:
Sprites:
	Location: PokemonData/red-blue/
	- 151 Pokémon (Gen 1)
	- Files named 1.png to 151.png
	- Standardized front-facing sprites
Lookup File:
	Location: PokemonData/PokemonLookup.txt
	Format:
		Number,Name
		001,Bulbasaur
		025,Pikachu
		...
Used to map image number → Pokémon name


Core Components:
1. Image Processing
- Load image
- Resize to 224x224 for AI
- Convert to numeric array
- Normalize using preprocess_input

2. Embedding Generation
- Convert image into feature vector using pretrained model

3. Similarity Comparison
- Uses cosine similarity
- Measures how similar two images are

4. Sprite Database
- Stores all Pokémon with:
  - Dex number
  - Name
  - File
  - Embedding

5. Prediction
- Compare input image to all known Pokémon
- Return best match


How to Run:

Install dependencies:
pip install tensorflow pillow numpy

Run:
py -3.11 pokemon_classifier.py

Input:
- relative filename (ex: 25.png)
OR
- full image path


Example Output (record, string, and integer):
Prediction Result
-----------------
Dex Number: 025
Pokemon:    Pikachu
Matched:    25.png
Similarity: 0.9234
Simple Predicted Name: Pikachu
Simple Predicted Number: 25


Notes / Limitations:
- Model always returns a result (even for non-Pokémon images)
- Works best with clean sprite images
- Less accurate on real-world images

Design Decisions:
- Used pretrained model instead of training from scratch
- Used image similarity instead of classification
- Limited dataset to Gen 1 for simplicity

Test Data: in the sprites folder there are a couple files not included in configuring the model that 
	can be used as control test data and those files are rg1.png, rg100.png, rg150.png, y1.png, y100.png, and y150.png
	these test files are from other sets (namely red-green and yellow, respectively) and have passed the test except
	the difficult y150.png which was the only one misclassified in this testing due to the big difference from the standard
	sprite used to configure and the small dataset used for AI configuration.

Summary:
This project demonstrates:
- use of pretrained AI models
- image processing
- feature extraction
- similarity-based prediction
- combining AI with structured data