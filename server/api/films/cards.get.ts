import { filmCard, films } from '../../utils/library'

export default defineEventHandler(() => films.map(filmCard))
