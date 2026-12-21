// FOT English Hymnal starter index. Provisional catalog IDs, NOT original book numbers.
// Lyrics must be verified against original public-domain editions before publishing.
const FOT_ENGLISH_HYMNS = Object.freeze([
  'Amazing Grace',
  'Holy, Holy, Holy',
  'What a Friend We Have in Jesus',
  'Blessed Assurance',
  'Rock of Ages',
  'Nearer, My God, to Thee',
  'All Hail the Power of Jesus\' Name',
  'Jesus Paid It All',
  'When I Survey the Wondrous Cross',
  'There Is a Fountain Filled with Blood',
  'Come Thou Fount of Every Blessing',
  'To God Be the Glory'
].map((title,i)=>Object.freeze({
  language:'en',number:'E'+String(i+1).padStart(3,'0'),title,
  rights:'unreviewed',source:'English starter index — source text pending verification'
})));
