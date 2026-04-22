import { use, useState, useEffect } from 'react'
import { Pokedex } from '../PokemonData/pokedex.ts'
import { TypeChart } from '../PokemonData/typechart.ts'
import { Learnsets } from '../PokemonData/learnsets.ts'

function Results({ searchTerm }) {
    const[num, setNum] = useState(Pokedex[searchTerm.toLowerCase()]?.num)
    const[imgSrc, setImgSrc] = useState('../PokemonData/sprites/' + num + '.png')
    const[showMiscStats, setShowMiscStats] = useState(false)
    const[showBaseStats, setShowBaseStats] = useState(false)
    const[showTMs, setShowTMs] = useState(false)
    const[showTutors, setShowTutors] = useState(false)
    const[showLevelUpMoves, setShowLevelUpMoves] = useState(false)
    const[generation, setGeneration] = useState(5)
    const[showTypeEffectiveness, setShowTypeEffectiveness] = useState(false)
    let [typeEffectiveness, setTypeEffectiveness] = useState({Bug: 0, Dark: 0, Dragon: 0, Electric: 0, Fairy: 0, Fighting: 0, Fire: 0, Flying: 0, Ghost: 0, Grass: 0, Ground: 0, Ice: 0, Normal: 0, Poison: 0, Psychic: 0, Rock: 0, Steel: 0, Water: 0})

    //ever time the search term is changed, grab all the new data
    useEffect(() => {
        if (Pokedex[searchTerm.toLowerCase()] == null){
            console.log("term is null")
        } else {
            //set the type effectiveness when the search term changes
            let number = Pokedex[searchTerm.toLowerCase()]?.num
            setNum(number)
            setImgSrc('../../public/sprites/' + number + '.png')
            setTypeEffectiveness(calculateTypeEffectiveness())
        }
    }, [searchTerm])

    const miscStats = () => {
        return (
            <>
                <div className='types'>type: {Pokedex[searchTerm.toLowerCase()]?.types.join(', ')}</div>
                <div className='abilities'>abilities: {mapAbilities(Object.entries(Pokedex[searchTerm.toLowerCase()]?.abilities))}</div>
                {Pokedex[searchTerm.toLowerCase()]?.genderRatio ? <div className='gender ratio'>gender ratio: {mapGenderRatio(Pokedex[searchTerm.toLowerCase()]?.genderRatio)}</div> : null}
                <div className='breeding'>
                    <div className='eggGroup'>egg group: {Pokedex[searchTerm.toLowerCase()]?.eggGroups.join(', ')}</div>
                </div>
            </>
        )
    }

    const mapAbilities = (abilities) => {
        return abilities.map(([key, ability]) => {
            return (<div key={key}>{ability}</div>)
        })
    }

    const mapGenderRatio = (genderRatio) => {
        let ratio = Object.entries(genderRatio)
        
        return ratio.map(([key, value]) => {
            return (
                <div key={key}>
                    {key}: {value * 100}%
                </div>
            )
        })
    }

    const mapBaseStats = (baseStats) => {
        return Object.entries(baseStats).map(([key, value]) => {
            return (
                <div key={key}>
                    {key}: {value}
                </div>
            )
        })
    }

    const mapTMMoveSets = (learnsets) => {

        let tmGens = {}
        //loop through each move, then loop through each entry of that move, if it has an M as the second character, add the gen to the tmGens object
        //i is the move, j is each entry of the move. names are always i[0], entries area always i[1]
        for (let i = 0; i < learnsets.length; i++){

            //check each entry of the move
            for (let j = 0; j < learnsets[i][1].length; j++){

                //check if its a tm entry
                if (learnsets[i][1][j].charAt(1) === 'M'){

                    //pull the number
                    let gen = parseInt(learnsets[i][1][j].charAt(0))
                    if (gen > 5) continue

                    //if the move is not in the list, add it, otherwise just add the gen
                    if (tmGens[learnsets[i][0]] == null){
                        tmGens[learnsets[i][0]] = [gen]
                    } else {
                        tmGens[learnsets[i][0]].push(gen)
                        tmGens[learnsets[i][0]].sort()
                    }
                }
            }
        }

        

        return learnsets.map(([key, value]) => {       
            for (let i = 0; i < value.length; i++){
                if(parseInt(value[i].charAt(0)) > 5) continue
                if (value[i].charAt(1) === 'M'){ 
                    return (
                        <div key={key}>
                            {key}, generations: {tmGens[key]?.join(', ')} 
                        </div>
                    )
                }
            }   
        })
    }

    const mapTutorMoveSets = (learnsets) => {

        let tutorGens = {}
        //loop through each move, then loop through each entry of that move, if it has an T as the second character, add the gen to the tutorGens object
        //i is the move, j is each entry of the move. names are always i[0], entries area always i[1]
        for (let i = 0; i < learnsets.length; i++){

            //check each entry of the move
            for (let j = 0; j < learnsets[i][1].length; j++){

                //check if its a tutor entry
                if (learnsets[i][1][j].charAt(1) === 'T'){

                    //pull the number
                    let gen = parseInt(learnsets[i][1][j].charAt(0))
                    if (gen > 5) continue

                    //if the move is not in the list, add it, otherwise just add the gen
                    if (tutorGens[learnsets[i][0]] == null){
                        tutorGens[learnsets[i][0]] = [gen]
                    } else {
                        tutorGens[learnsets[i][0]].push(gen)
                        tutorGens[learnsets[i][0]].sort()
                    }
                }
            }
        }

        return learnsets.map(([key, value]) => {       
            for (let i = 0; i < value.length; i++){
                if(parseInt(value[i].charAt(0)) > 5) continue
                if (value[i].charAt(1) === 'T'){ 
                    return (
                        <div key={key}>
                            {key}, generations: {tutorGens[key]?.join(', ')} 
                        </div>
                    )
                }
            }
        })
    }

    const mapLevelMoves = (learnsets, generation) => {
        let tempGen = generation   
        //for each generation, check if moves are learned by level up, if not, go up a gen and check again until you find some level up moves
        let count = 0
        do {
            for (let i = 0; i < learnsets.length; i++){
                let value = learnsets[i][1]
                
                //if the move is learned in this gen, then the count will go up
                for (let j = 0; j < value.length; j++){
                    if (value[j].charAt(1) === 'L' && parseInt(value[j].charAt(0)) == tempGen){
                        count++
                    }
                }

            }
            if (count === 0 && tempGen <= 5) tempGen++
        }while (count === 0 && tempGen <= 5)

        return learnsets.map(([key, value]) => {
            for (let i = 0; i < value.length; i++){
                if (value[i].charAt(1) === 'L' && parseInt(value[i].charAt(0)) == tempGen){ 
                    return (
                        <div key={key}>
                            {key}, Level: {value[i].slice(2)}
                        </div>
                    )
                }
            }
        })
    }

    function calculateTypeEffectiveness(){
        const ignoredTerms = ['brn', 'frz', 'par', 'psn', 'tox', 'trapped', 'stellar', 'sandstorm', 'hail', 'powder']
        let tempEffectiveness = {Bug: 0, Dark: 0, Dragon: 0, Electric: 0, Fairy: 0, Fighting: 0, Fire: 0, Flying: 0, Ghost: 0, Grass: 0, Ground: 0, Ice: 0, Normal: 0, Poison: 0, Psychic: 0, Rock: 0, Steel: 0, Water: 0}
        let types = Pokedex[searchTerm.toLowerCase()]?.types

        //calculate type effectiveness for pokemon
        for (let i = 0; i < types.length; i++){
            let type = Pokedex[searchTerm.toLowerCase()]?.types[i]

            for (const [key, value] of Object.entries(TypeChart[type.toLowerCase()].damageTaken)){
                if (ignoredTerms.includes(key)) continue

                //if no entry for the type, initialize it to 0
                if (tempEffectiveness[key] == null){
                    tempEffectiveness[key] = 0
                } else if (tempEffectiveness[key] === 1000){
                    continue //if the type is already immune, it stays immune
                }

                //key 0 is normal effectiveness, 1 is not very effective, 2 is super effective
                if (value == 0){
                    continue
                } else if (value == 2){
                    let ogValue = tempEffectiveness[key]
                    tempEffectiveness[key] -= 2
                } else if (value == 1){
                    tempEffectiveness[key] += 2
                } else if (value == 3){
                    //1000 is used to represent immunity
                    tempEffectiveness[key] = 1000
                }
            }
        }
        return tempEffectiveness
    }

    const mapWeakValues = () => {
        return Object.entries(typeEffectiveness).map(([key, value]) => {
            if (value > 0 && value !== 1000){        
                return <div key={key} className={`badge type-${key.toLowerCase()}`}>{key}: {value * -1}x</div>
            }
            return null
        })
    }

    const mapResistValues = () => {
        return Object.entries(typeEffectiveness).map(([key, value]) => {
            if (value < 0){        
                return <div key={key} className={`badge type-${key.toLowerCase()}`}>{key}: {value * -1}x</div>
            }
            return null
        })
    }

    const mapImmuneValues = () => {
        return Object.entries(typeEffectiveness).map(([key, value]) => {
            if (value === 1000){        
                return <div key={key} className={`badge type-${key.toLowerCase()}`}>{key}</div>
            }
            return null
        })
    }


    return (
        <>
            <h1>{searchTerm}</h1>
            <div className='results section'>
                <div className='imgBox'><img src={imgSrc} alt={searchTerm} /></div>

                <div className='miscStats'>
                    <h2 onClick={() => setShowMiscStats(!showMiscStats)}>Misc Stats</h2>
                    {showMiscStats && miscStats()}
                </div>

                <div className='stats'>
                    <h2 onClick={() => setShowBaseStats(!showBaseStats)}>Base Stats</h2>
                    {showBaseStats && mapBaseStats(Pokedex[searchTerm.toLowerCase()]?.baseStats)}
                </div>

                <div className='tmMoveSets'>
                    <h2 onClick={() => setShowTMs(!showTMs) }>TM Moves</h2>
                    {(showTMs) ? mapTMMoveSets(Object.entries(Learnsets[searchTerm.toLowerCase()]?.learnset)) : null}
                </div>

                <div className='tutorMoves'>
                    <h2 onClick={() => setShowTutors(!showTutors) }>Tutor Moves</h2>
                    {(showTutors) ? mapTutorMoveSets(Object.entries(Learnsets[searchTerm.toLowerCase()]?.learnset)) : null}
                </div>

                <div className='levelUpMoves'>
                    <h2 onClick={() => setShowLevelUpMoves(!showLevelUpMoves)}>Level Up Moves</h2>
                    <div className='generationSelect'>
                        <label htmlFor='generation'>Generation: </label>
                        <select name='generation' defaultValue={5} onChange={(e) => setGeneration(parseInt(e.target.value))}>
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                            <option value={4}>4</option>
                            <option value={5}>5</option>
                        </select>
                    </div>
                    {showLevelUpMoves && mapLevelMoves(Object.entries(Learnsets[searchTerm.toLowerCase()]?.learnset), generation)}
                </div>

                <div className='typeEffectiveness'>
                    <h2 onClick={() => setShowTypeEffectiveness(!showTypeEffectiveness)}>Type Effectiveness</h2>
                    {showTypeEffectiveness && (
                        <div>
                            <div className='weakValues'>
                                <h3>weaknesses:</h3>{mapWeakValues()}
                            </div>
                            <div className='resistValues'>
                                <h3>resistances:</h3>{mapResistValues()}
                            </div>
                            <div className='immuneValues'>
                                <h3>immunities:</h3>{mapImmuneValues()}
                            </div>
                    </div>)}
                </div>
            </div>
        </>
    )
}

export default Results