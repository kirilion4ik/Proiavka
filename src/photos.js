import { t } from './app.js'

// name, width / height, author, author's page on Unsplash
export const PHOTOS = [
  ['portrait-1', 0.666, 'Project 290', 'project290'],
  ['portrait-2', 0.666, 'Godfred Kwakye', 'creativekg'],
  ['portrait-3', 0.666, 'Rustin mokhtari', 'rastin2001'],
  ['portrait-4', 1.508, 'Kristina Bekher', 'ninjagexly'],
  ['portrait-5', 0.8, 'Ben Iwara', '1hundredimages'],
  ['portrait-6', 0.667, 'Teslariu Mihai', 'mihaiteslariu0'],
  ['portrait-7', 0.562, 'Branislav Rodman', 'branislavrodman'],
  ['two-1', 1.5, 'Jeremy Wong Weddings', 'jeremywongweddings'],
  ['two-2', 0.665, 'Karsten Winegeart', '_karsten'],
  ['two-3', 1.5, 'Brianna Parks', 'briannaparksphotography'],
  ['two-4', 1.5, 'Foto Pettine', 'fotopettine'],
  ['two-5', 0.814, 'Lauren Rader', 'laurenraderphoto'],
  ['two-6', 1.5, 'Mariela Ferbo', 'marielaferbo'],
  ['move-1', 0.666, 'Morgan Petroski', 'morganpetroskiphoto'],
  ['move-2', 1.5, 'Ahmad Odeh', 'aoddeh'],
  ['move-3', 0.666, 'Leon JL', 'leoncooper'],
  ['move-4', 0.666, 'Karsten Winegeart', '_karsten'],
  ['move-5', 0.586, 'Forest S', 'forest_ms'],
  ['move-6', 1.5, 'Ahmad Odeh', 'aoddeh'],
  ['move-7', 0.666, 'Mircea Solomiea', 'mirceadrian'],
  ['thing-1', 0.666, 'Virginia Long', 'virginialong'],
  ['thing-2', 1.093, 'Bryam Blanco', 'bryamb'],
  ['thing-3', 0.666, 'Kate Laine', 'kikimora33'],
  ['thing-4', 1.5, 'Jan-Willem van Braak', 'jwvbraak'],
  ['thing-5', 0.714, 'Kate Laine', 'kikimora33'],
  ['thing-6', 0.666, 'Kate Laine', 'kikimora33']
].map(([name, ratio, by, page]) => ({ name, ratio, by, url: `https://unsplash.com/@${page}`, series: name.split('-')[0] }))
export const series = (slug) => PHOTOS.filter((p) => p.series === slug)
export const alt = (name) => t('photos')[name] || ''
// The face of each kind of shoot
export const COVER = { portrait: 'portrait-3', two: 'two-5', move: 'move-1', thing: 'thing-3' }
