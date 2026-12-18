import { films, people } from '../../utils/library'

export default defineEventHandler(event => {
  const film = films.find(entry => entry.id === getRouterParam(event, 'id'))
  if (!film) throw createError({ statusCode: 404, statusMessage: 'Film not found' })
  return {
    ...film,
    cast: film.cast.flatMap(credit => people.filter(person => person.id === credit.id).map(person => ({ ...person, role: credit.role }))),
    people: people.filter(person => (film.directors as string[]).includes(person.id))
      .map(({ id, name }) => ({ id, name }))
  }
})

