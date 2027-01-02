import { useEffect, useRef, useState } from 'react'

// An input that waits until you stop typing before it reports the new value,
// so we don't send a request for every letter.
function DebouncedInput({ value, onChange, delay = 400, ...inputProps }) {
  const [text, setText] = useState(value)
  const [previousValue, setPreviousValue] = useState(value)
  const [sent, setSent] = useState(null)

  // the value can also change from outside (back button, reset), then we show the new one.
  // if it's just our own value coming back, keep the text, the user may have typed more
  if (value !== previousValue) {
    setPreviousValue(value)
    setSent(null)
    if (value !== sent) setText(value)
  }

  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    const next = text.trim()
    if (next === value) return undefined
    const timer = setTimeout(() => {
      setSent(next)
      onChangeRef.current(next)
    }, delay)
    return () => clearTimeout(timer)
  }, [text, value, delay])

  return <input {...inputProps} value={text} onChange={(event) => setText(event.target.value)} />
}

export default DebouncedInput
