import { useState } from 'react'
import { Pokedex } from '../PokemonData/pokedex.ts'

function ImgSearch({ setTerm, setSearch = null }) {
    const [file, setFile] = useState(null)
    
    const handleFileChange = async (e) => {
        let img = e.target.files[0]
        setFile(img)

        //setup the form
        const formData = new FormData();
        formData.append("img", img);

        //make the request
        let result = await fetch("http://localhost:5000/predict", {
            method: "POST",
            body: formData
        });
        result = await result.json()
        result = result.result

        //find the pokemon and if it is available, update the search terms and switch to the search layout
        const pokemon = Object.values(Pokedex).find(p => p.num === result)
        if (pokemon) {
            setTerm(pokemon.name)
            if(setSearch != null){
                setSearch(true)
            }
        } else {
            console.log("could not get image result")
            console.log(result)
        }
    }

    return (
        <>
            <input type='file'
                onChange={handleFileChange}
            ></input>
        </>
    )
}

export default ImgSearch