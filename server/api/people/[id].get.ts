import { filmCard, films, people } from '../../utils/library'

export default defineEventHandler(event => {
  const person = people.find(entry => entry.id === getRouterParam(event, 'id'))
  if (!person) throw createError({ statusCode: 404, statusMessage: 'Person not found' })
  return { ...person, films: films.filter(film => (film.directors as string[]).includes(person.id) || film.cast.some(credit => credit.id === person.id))
    .map(film => ({ ...filmCard(film), role: film.cast.find(credit => credit.id === person.id)?.role })) }
})

