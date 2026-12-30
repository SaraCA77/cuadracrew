import {test} from 'node:test';
import assert from 'node:assert/strict';
import {proposalLink,officialEmbedId,parseProposalText,parseOfficialEmbed,officialPreviewLink} from '../src/proposalImport.ts';
test('Airbnb URL extracts only public parameters',()=>{
 const r=proposalLink('https://www.airbnb.com/rooms/123456?check_in=2027-02-01&check_out=2027-02-04&adults=3&children=1&currency=COP&token=secret');
 assert.equal(r.listingId,'123456');assert.equal(r.people,4);assert.equal(r.start,'2027-02-01');assert.equal(r.end,'2027-02-04');assert.equal(r.kind,'Stay');assert.ok(!r.url.includes('token'));assert.equal(r.title,undefined)
});
test('Booking name is a slug suggestion; malformed dates rejected',()=>{
 const r=proposalLink('https://www.booking.com/hotel/co/casa-playa.es.html?checkin=2027-02-31&group_adults=4');
 assert.equal(r.title,'Casa playa');assert.equal(r.start,undefined);assert.equal(r.people,4);
});
test('official code matches source listing and never accepts arbitrary URL',()=>{
 const code='<div class="airbnb-embed-frame" data-id="123456"><script src="https://www.airbnb.com/embeddable/airbnb_jssdk"></script></div>';
 assert.equal(officialEmbedId(code,'https://www.airbnb.com/rooms/123456'),'123456');
 assert.equal(officialEmbedId(code,'https://www.airbnb.com/rooms/987654'),undefined);
 assert.equal(officialEmbedId(code,'https://airbnb.com.evil.org/rooms/123456'),undefined);
});
test('OCR suggests explicitly labeled total and group currency, not nightly price',()=>{
 assert.equal(parseProposalText('COP $320.000 por noche\nTotal COP $1.280.000\n4 huéspedes\n★ 4,85','COP').cost,'1280000');
 assert.equal(parseProposalText('Total USD 500.00','COP').cost,undefined);
 assert.equal(parseProposalText('Total $500.000','COP').cost,undefined);
 assert.equal(parseProposalText('USD 50 per night','USD').cost,undefined);
 assert.equal(parseProposalText('Total USD 1,250.50','USD').cost,'1250.50');
 assert.equal(parseProposalText('Total COP 500.000\nTotal COP 600.000','COP').cost,undefined);
});
test('Colombian Airbnb embed matches full 19-digit listing and extracts visible details',()=>{
 const id='1081787528769218126', link='https://www.airbnb.com.co/rooms/'+id+'?check_in=2027-09-01&check_out=2027-09-07&adults=2&s=67';
 const code='<div class="airbnb-embed-frame" data-id="'+id+'"><a href="https://www.airbnb.com.co/rooms/'+id+'?check_in=2027-09-01&amp;adults=2">Vivienda rentada · Milán · ★4.87 · 1 habitación · 1 cama · 1 baño</a><script async="" src="https://www.airbnb.com.co/embeddable/airbnb_jssdk"></script></div>';
 assert.equal(officialEmbedId(code,link),id);
 assert.equal(officialEmbedId(code.replace('data-id="'+id+'"','data-id="123"'),link),undefined);
 assert.equal(officialEmbedId(code.replace('www.airbnb.com.co/embeddable','www.airbnb.com.co.evil.test/embeddable'),link),undefined);
 assert.equal(officialEmbedId(code.replace('/rooms/'+id,'/rooms/123'),link),undefined);
 const data=parseOfficialEmbed(code,link,'COP');assert.equal(data.location,'Milán');assert.equal(data.rating,'4.87');assert.equal(data.title,'Vivienda rentada · Milán');assert.equal(data.details,'1 habitación · 1 cama · 1 baño');assert.equal(data.cost,undefined);
 assert.equal(officialPreviewLink(id,link).origin,'https://www.airbnb.com.co');assert.ok(officialPreviewLink(id,link).url.includes('check_in=2027-09-01'));
});
