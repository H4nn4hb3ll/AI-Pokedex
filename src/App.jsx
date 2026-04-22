import { useState } from 'react'
import Landing from './Components/Landing.jsx' 
import Search from './Components/Search.jsx'
import './App.css'

function App() {
  const [searched, setSearch] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  //{searched === false ? <Landing setSearch={setSearch} setTerm={setSearchTerm} /> : <Search searchTerm={searchTerm} />}

  return (
    <>
      {searched === false ? <Landing setSearch={setSearch} setTerm={setSearchTerm} /> : <Search searchTerm={searchTerm} />}
    </>
  )
}

export default App
