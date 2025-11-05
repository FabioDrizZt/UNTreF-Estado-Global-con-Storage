import { useState, useEffect } from "react"

export default function useStorage(key, initialValue) {
  let item = localStorage.getItem(key)
  try {
    item = JSON.parse(item)
  } catch (error) {
    console.log('error: ', error)
  }
  const [state, setState] = useState(item || initialValue)

  // Guardar el estado en localStorage
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state))
  }, [key, state])

  return [state, setState]
}
