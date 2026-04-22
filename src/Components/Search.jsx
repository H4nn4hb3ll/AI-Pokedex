import { use, useState, useEffect } from 'react'
import ImgSearch from './ImgSearch.jsx'
import Results from './Results.jsx'
import { Pokedex } from '../PokemonData/pokedex.ts'

function Search({ searchTerm }) {
    const [term, setTerm] = useState(searchTerm) //initializes the search term
    let [dispalyTerm, setDisplayTerm] = useState(term)
    let [termFound, setTermFound] = useState(true)

    //validate the search on render
    useEffect(() => {
        if (term === '' || term == null || Pokedex[term.toLowerCase()] == null)
            setTermFound(false)
    }, [])

    //validate the search every time term is changed
    useEffect(() => {
        if (term === '' || term == null)
            setTermFound(false)
    }, [setTerm])

    //changes the search criteria when search button is clicked
    const handleSearch = () => {
        setTerm(dispalyTerm)
        if(!Pokedex[dispalyTerm.toLowerCase()])
            setTermFound(false)
        else setTermFound(true)
    }

    return (
        <>
            <nav className='altLayout' display ='flex'>
                <div className='altTitleBox'>Pokedex</div>
                <input 
                    className='searchBar' 
                    placeholder='Search for a Pokemon...' 
                    value={dispalyTerm}
                    onChange={(e) => setDisplayTerm(e.target.value)}
                ></input>

                <ImgSearch setTerm={setTerm} setDisplayTerm={setDisplayTerm}/>

                <button className='searchButton' onClick={handleSearch}>Search</button>
            </nav>

            <div className='results section'>
                {(!termFound) ? <h1>Pokemon not found</h1> : <Results searchTerm={term}/>}
            </div>
        </>
    ) 
}

export default Search