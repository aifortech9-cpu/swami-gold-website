/* Swami Gold: reference designs. Replace with the real catalogue. */
const WHATSAPP_NUMBER = '918668719160';

const CATS = {
  rings:    {name:'Gold Rings',    one:'Ring',    img:'ring-royal',  pos:'97% 50%', line:'Filigree, solitaire and everyday bands'},
  pendants: {name:'Gold Pendants', one:'Pendant', img:'pend-surya',  pos:'45% 50%', line:'Temple medallions to modern drops'},
  chains:   {name:'Gold Chains',   one:'Chain',   img:'chain-box',   pos:'50% 50%', line:'Box, curb, Bismark and bead'},
  earrings: {name:'Gold Earrings', one:'Earrings',img:'ear-lakshmi', pos:'70% 50%', line:'Jhumkas, chandbalis and studs'},
  bangles:  {name:'Gold Bangles',  one:'Bangle',  img:'bang-kada',   pos:'62% 50%', line:'Kadas, carved sets and stone work'}
};

const COLLS = {
  royal:       {name:'Royal Collection',       img:'set-nakshi',  pos:'12% 30%', line:'Nakshi relief, pearls and ruby drops with the presence of court jewellery.'},
  bridal:      {name:'Bridal Collection',      img:'bride',       pos:'50% 62%', line:'Layered sets for the day every detail is remembered.'},
  traditional: {name:'Traditional Collection', img:'set-temple',  pos:'50% 40%', line:'Kemp stones, jhumkas and temple forms.'},
  contemporary:{name:'Contemporary Collection',img:'chain-paper', pos:'50% 50%', line:'Clean links and light lines for daily wear.'},
  festive:     {name:'Festive Collection',     img:'mehndi',      pos:'50% 20%', line:'Colour, pearls and polish for the season.'}
};

/* code, name, category, purity, grams, style, collections, flags (t trending, n new), image, card position, close-up point, description */
const PRODUCTS = [
  ['SG-R001','Gold Royal Ring','rings',22,8.4,'traditional','royal festive','t','ring-royal','97% 50%','70% 45%','A domed flower of fine filigree wire around a green cabochon, edged with drop-shaped stones.'],
  ['SG-R002','Rose Blossom Ring','rings',18,5.2,'modern','bridal contemporary','tn','ring-blossom','28% 60%','48% 52%','Oval stones gathered into a raised cluster on a split, rope-textured shank.'],
  ['SG-R003','Solitaire Line Ring','rings',18,3.1,'modern','contemporary','n','ring-solitaire','35% 50%','54% 58%','A single square setting on a double band with a fine channel of stones between.'],
  ['SG-R004','Woven Trio Rings','rings',18,9.6,'modern','contemporary','','ring-trio','58% 50%','52% 45%','Three woven-texture bands, each with its own pavé motif. Wear one or stack all three.'],
  ['SG-R005','Jali Band Pair','rings',18,11.2,'modern','bridal contemporary','n','ring-pair','56% 60%','62% 62%','Matched faceted bands with a pierced lattice hidden on the inner face.'],
  ['SG-P001','Surya Nakshi Pendant','pendants',22,24.5,'traditional','royal traditional festive','t','pend-surya','45% 50%','50% 72%','A carved sun medallion ringed in red stones, carried on a triple strand of ribbed gold beads.'],
  ['SG-P002','Amber Drop Pendant','pendants',18,4.3,'modern','contemporary','tn','pend-amber','38% 50%','45% 65%','A warm polished stone suspended in an open drop, with a half-line of small brilliants.'],
  ['SG-P003','Golden Dew Pendant','pendants',18,6.8,'modern','contemporary','','pend-drop','50% 55%','50% 62%','A smooth, high-polish teardrop folding around a textured centre.'],
  ['SG-P004','Kamal Flower Pendant','pendants',22,12.6,'traditional','traditional festive','n','pend-kamal','22% 60%','36% 62%','A six-petal lotus with carved beads above and a pair of light tassels below.'],
  ['SG-P005','Mukut Crown Pendant','pendants',18,15.4,'modern','royal','','pend-mukut','50% 60%','52% 74%','A stone-set crown on a rope chain, bold enough to be worn alone.'],
  ['SG-C001','Heritage Box Chain','chains',22,28.0,'traditional','traditional royal','t','chain-box','50% 50%','46% 35%','Hand-finished faceted box links with a deep yellow tone and a steady, flexible fall.'],
  ['SG-C002','Royal Curb Chain','chains',22,32.5,'modern','royal contemporary','t','chain-curb','50% 40%','50% 58%','Broad, flat-polished curb links that catch light along the full length.'],
  ['SG-C003','Bismark Weave Chain','chains',18,21.3,'modern','contemporary','n','chain-bismark','40% 50%','22% 45%','Interlocked double links woven into a solid, fluid band.'],
  ['SG-C004','Cuban Link Chain','chains',18,26.7,'modern','contemporary','','chain-link','45% 50%','40% 60%','A rounded Cuban link with an adjustable clasp extension.'],
  ['SG-C005','Paperclip Chain Set','chains',18,7.9,'modern','contemporary','n','chain-paper','50% 50%','50% 45%','Five light link styles, from slim ovals to long paperclip links.'],
  ['SG-C006','Moti Bead Chain','chains',22,14.2,'traditional','traditional festive','','chain-moti','70% 55%','60% 58%','A faceted ball chain gathering into granulated gold beads and a small drop.'],
  ['SG-E001','Rava Jhumka Earrings','earrings',22,13.5,'traditional','traditional bridal','t','ear-jhumka','0% 50%','38% 50%','Filigree studs with two tiers of jhumka bells and loose gold beads.'],
  ['SG-E002','Lakshmi Temple Jhumka','earrings',22,22.8,'traditional','royal bridal traditional festive','t','ear-lakshmi','70% 55%','59% 45%','A seated Lakshmi motif above a full jhumka set with rows of red stones.'],
  ['SG-E003','Phool Brilliant Studs','earrings',18,4.6,'traditional','bridal festive','n','ear-stud','76% 60%','62% 58%','A round centre stone within a beaded collar and twelve small petals.'],
  ['SG-E004','Golden Dew Earrings','earrings',18,9.1,'modern','contemporary','n','ear-drop','50% 50%','15% 52%','High-polish drops with a textured heart. Made to pair with the Golden Dew pendant.','ear-drop2'],
  ['SG-E005','Nakshi Chandbali','earrings',22,26.4,'traditional','royal bridal festive','','ear-chand','0% 50%','27% 50%','Crescent chandbalis in nakshi relief with red drops and a green centre stone.','set-nakshi'],
  ['SG-B001','Rajwadi Screw Kada','bangles',22,38.6,'traditional','royal bridal','t','bang-kada','62% 50%','64% 58%','A beaded, hand-textured kada with paired red stones and a traditional screw clasp.'],
  ['SG-B002','Carved Bangle Set','bangles',22,64.0,'traditional','bridal traditional','t','bang-carved','0% 45%','22% 48%','A full stack of fine and broad bangles, each carved with a different pattern.'],
  ['SG-B003','Manik Stone Bangles','bangles',22,42.3,'traditional','bridal festive','n','bang-ruby','50% 60%','48% 42%','Two rows of deep red stones in fluted gold collars, finished with a pearl drop.'],
  ['SG-B004','Lehar Wave Bangles','bangles',22,18.9,'modern','festive contemporary','n','bang-wave','50% 50%','48% 46%','Twin wires in a gentle wave, joined by stone-set bars.'],
  ['SG-B005','Jali Dot Bangles','bangles',22,24.7,'traditional','traditional','','bang-jali','45% 60%','50% 55%','Fine beaded rows broken by oval two-tone panels.'],
  ['SG-B006','Noor Crystal Bangles','bangles',18,29.5,'modern','bridal','','bang-crystal','40% 60%','45% 50%','Openwork frames around champagne-toned stones, hinged for an easy fit.']
].map(([code,name,cat,k,g,style,colls,fl,img,pos,det,desc,img2])=>({code,name,cat,k,g,style,colls:colls.split(' '),trend:fl.includes('t'),isNew:fl.includes('n'),img,pos,det,desc,img2,id:code.toLowerCase(),
  avail:g>30?'Made to order':'Available on enquiry'}));

const TECH = [
  ['Nakshi','Motifs raised from sheet gold by working it from behind and chasing it from the front.','pend-surya','52% 88%',2.3],
  ['Jali and filigree','Fine wire curled and soldered into lace, so a large piece stays light on the body.','ring-royal','88% 40%',1.7],
  ['Rava','Tiny gold grains fused to the surface, giving bells and beads their soft sparkle.','ear-jhumka','34% 52%',2],
  ['Stone setting','Coloured stones held in hand-formed gold collars, the signature of temple and bridal sets.','bang-ruby','50% 40%',1.5]
];

const CRAFT = [
  ['Shape','Wire, sheet and grain are drawn, cut and curved by hand into the bones of a design.','craft-plier','50% 40%'],
  ['Join','A small flame and a steady hand bring the parts together, one join at a time.','craft-torch','50% 50%'],
  ['Refine','Edges are cleaned and details opened up under the wheel, link by link.','craft-hands','45% 50%'],
  ['Finish','Every surface is checked up close and worked until the light runs cleanly across it.','craft-bench','75% 50%']
];

const VALUES = [
  ['Traditional Heritage','Forms and motifs drawn from Indian jewellery.','lotus'],
  ['Fine Craftsmanship','Attention to line, joint and finish.','tools'],
  ['Wholesale Partnerships','Built around retailers and bulk buyers.','hands'],
  ['Quality Focus','Purity and weight stated for each design.','scale'],
  ['Customer Relationships','Direct conversation, from enquiry onwards.','chat']
];

const FAQ = [
  ['Does Swami Gold provide wholesale jewellery?','Yes. Swami Gold is a wholesale gold jewellery business. Share what you are looking for through the wholesale enquiry form and the team can take it from there.','wholesale','Send a wholesale enquiry'],
  ['How can I request a catalogue?','Use Request Catalogue in the wholesale section. You can also page through the catalogue on this site.','catalogue','Request the catalogue'],
  ['Which jewellery categories are available?','Rings, pendants, chains, earrings and bangles. You can filter the full range by purity, weight and style.','#all-jewellery','See all jewellery'],
  ['How can I enquire about gold purity?','Each design lists its purity. To confirm details for a specific piece, send an enquiry with its product code.','contact','Ask about purity'],
  ['Do you accept bulk orders?','Bulk enquiries are welcome. Quantities, timelines and terms are confirmed directly with the team, so please send your requirement.','wholesale','Discuss a bulk order'],
  ['How can I contact the business?','Call or WhatsApp +91 86687 19160, email swamigold203@gmail.com, or visit Shop No. 7A, 491 Raviwar Peth, Pune 411002.','contact','Go to contact']
];
