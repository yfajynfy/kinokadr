import { LIBRARY_KEY } from '~/utils/localLibrary'

export default defineNuxtPlugin(() => {
  const library = useLibrary()
  onNuxtReady(() => {
    library.initialize()
    window.addEventListener('storage', event => {
      if (event.key === LIBRARY_KEY || event.key === null) library.initialize()
    })
  })
})
