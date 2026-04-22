import { useState } from 'react'
import ImgSearch from './ImgSearch.jsx'

function Landing({ setSearch, setTerm }) {
    let [dispalyTerm, setDisplayTerm] = useState('')

    const handleSearch = () => {
        if (dispalyTerm === '') return
        setTerm(dispalyTerm)
        setSearch(true)
    }

    return (
        <>
            <h1 className='titleBox'>Pokedex</h1>
            <div className='landingLayout'>
                <input 
                    className='searchBar' 
                    placeholder='Search for a Pokemon...' 
                    value={dispalyTerm}
                    onChange={(e) => setDisplayTerm(e.target.value)}
                ></input>

                <ImgSearch setTerm={setTerm} setSearch={setSearch}/>

                <button className='searchButton' onClick={handleSearch}>Search</button>
            </div>
        </>
    )
}

export default Landing