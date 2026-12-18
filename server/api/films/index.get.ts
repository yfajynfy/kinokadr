import { filmCard, films, genres, years } from '../../utils/library'

export default defineEventHandler(event => {
  const query = getQuery(event)
  const genre = typeof query.genre === 'string' && genres.includes(query.genre) ? query.genre : ''
  const year = typeof query.year === 'string' && years.includes(Number(query.year)) ? Number(query.year) : 0
  const page = Number(query.page ?? 1)
  if (!Number.isSafeInteger(page) || page < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid page' })
  }
  const pageSize = 8
  const matching = films.filter(film => (!genre || film.genres.includes(genre)) && (!year || film.year === year))
  const start = (page - 1) * pageSize
  return { items: matching.slice(start, start + pageSize).map(filmCard), total: matching.length, pageSize, genres, years }
})

