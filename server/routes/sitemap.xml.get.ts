import { films, people } from '../utils/library'

export default defineEventHandler(event => {
  const origin = useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin
  const paths = ['/', ...films.map(film => '/films/' + film.id), ...people.map(person => '/people/' + person.id)]
  const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map(path => '<url><loc>' + escape(new URL(path, origin).href) + '</loc></url>').join('') + '</urlset>'
})

