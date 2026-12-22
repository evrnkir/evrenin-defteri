(()=>{
const puzzles=[[["000600004762489015849001706204390167930700040176804903017060039403150682028900500","351672894762489315849531726284395167935716248176824953517268439493157682628943571"],["002050097700243068850917020005180042900072306074006010068794235090320681503060974","342658197719243568856917423635189742981472356274536819168794235497325681523861974"],["206038000405720318018045276052013984084502103160894702000000809039450021620009500","276138495495726318318945276752613984984572163163894752547261839839457621621389547"],["001208497400003502000040600700016253069325748253074060320500910075490326904602870","631258497497163582582749631748916253169325748253874169326587914875491326914632875"]],[["034000008502010009860309725000001804000064930086030071029156480348097150605000007","934725618572618349861349725293571864157864932486932571729156483348297156615483297"],["083000062010500030056043000320400006675238009900705083507002340860310900130007628","483179562719526834256843197328491756675238419941765283597682341862314975134957628"],["605001208824000009900084356710420000240000167050076090400852030500600970060047825","635791248824365719971284356716429583249538167358176492497852631582613974163947825"],["609015342002080007007000860070020030000403706004600210963050401241069078058100693","689715342432986157517234869876521934125493786394678215963857421241369578758142693"]],[["379062080004501000000007062050800304108370000740005000082190740900046008060208000","379462581624581937815937462256819374198374625743625819582193746931746258467258193"],["003098042100000500000036108600079054007200603040003800308020005006000920002465301","563198742189742536724536198631879254897254613245613879318927465456381927972465381"],["008905300510000000237000105106003000300200900002690750700028609020460010900007238","648915372519732486237846195196573824375284961482691753751328649823469517964157238"],["000700059000021740400850000900513267003200400607000000390170684700080005064005100","231746859589321746476859321948513267153267498627498513395172684712684935864935172"]],[["429800000700040538000006402090007000104020000807600000008700004040090307001400980","429853761716249538583176492295387146164925873837614259958731624642598317371462985"],["900308074002054000000060030600002100200900006000030042009001420060000057300007861","916328574832754619475169238683472195247915386591836742759681423168243957324597861"],["000002030190354000004780019600008003218400000000005000041503700020940050000020100","786192435192354678354786219675218943218439567439675821941563782827941356563827194"],["000000080040085001350070406980007030503000060006532000800741000014200000065090000","197624583642385971358179426981467235523918764476532819839741652714256398265893147"]],[["804001067700004100020000000000009005100532074032400000008600049050007002000000000","894321567765894123321765498476189235189532674532476981218653749653947812947218356"],["103050000000004080070030000604010950000000020000200137007083000008000010546100003","183659274965724381472831569624317958731598426859246137217983645398465712546172893"],["360000004401609000080001000000120090203000400600500300136000245040000000000000601","369875124421639587785241963854123796213967458697584312136798245542316879978452631"],["070293006900000500000000230000300000810000300003400095400970000709008000080105020","175293846932864571648517239597326418814759362263481795451972683729638154386145927"]]],chess=[{"board":"11111111111B111111111111111111111111111K111111Q11111111111111k11","moves":["d7c8","d7e8","d7e6","d7f5","d7g4","d7h3","d7c6","d7b5","d7a4","h4g5","h4h5","h4h3","h4g4","g3f4","g3e5","g3d6","g3c7","g3b8","g3g4","g3g5","g3g6","g3g7","g3g8","g3h3","g3h2","g3g2","g3g1","g3f2","g3e1","g3f3","g3e3","g3d3","g3c3","g3b3","g3a3"],"mate":"d7b5"},{"board":"1111111k111111111111K1111111111111111111111R1111111111R111111111","moves":["e6d7","e6e7","e6f7","e6f6","e6f5","e6e5","e6d5","e6d6","d3d4","d3d5","d3d6","d3d7","d3d8","d3e3","d3f3","d3g3","d3h3","d3d2","d3d1","d3c3","d3b3","d3a3","g2g3","g2g4","g2g5","g2g6","g2g7","g2g8","g2h2","g2g1","g2f2","g2e2","g2d2","g2c2","g2b2","g2a2"],"mate":"d3h3"},{"board":"k11111111111111111111111111111111R1111K1111111111111111111111R11","moves":["b4b5","b4b6","b4b7","b4b8","b4c4","b4d4","b4e4","b4f4","b4b3","b4b2","b4b1","b4a4","g4f5","g4g5","g4h5","g4h4","g4h3","g4g3","g4f3","g4f4","f1f2","f1f3","f1f4","f1f5","f1f6","f1f7","f1f8","f1g1","f1h1","f1e1","f1d1","f1c1","f1b1","f1a1"],"mate":"f1a1"},{"board":"11111Q111111111k1111111111111111111111R11111111111111K1111111111","moves":["f8g8","f8h8","f8g7","f8h6","f8f7","f8f6","f8f5","f8f4","f8f3","f8e7","f8d6","f8c5","f8b4","f8a3","f8e8","f8d8","f8c8","f8b8","f8a8","g4g5","g4g6","g4g7","g4g8","g4h4","g4g3","g4g2","g4g1","g4f4","g4e4","g4d4","g4c4","g4b4","g4a4","f2e3","f2f3","f2g3","f2g2","f2g1","f2f1","f2e1","f2e2"],"mate":"f8g7"},{"board":"11K11k111Q11111111111111111111N111111111111111111111111111111111","moves":["c8d8","c8d7","c8c7","c8b8","b7a8","b7b8","b7c7","b7d7","b7e7","b7f7","b7g7","b7h7","b7c6","b7d5","b7e4","b7f3","b7g2","b7h1","b7b6","b7b5","b7b4","b7b3","b7b2","b7b1","b7a6","b7a7","g5e6","g5f7","g5h7","g5h3","g5f3","g5e4"],"mate":"b7f7"},{"board":"111K11111111111k111111111111111111111111R111111111111111111111R1","moves":["d8e8","d8e7","d8d7","d8c7","d8c8","a3a4","a3a5","a3a6","a3a7","a3a8","a3b3","a3c3","a3d3","a3e3","a3f3","a3g3","a3h3","a3a2","a3a1","g1g2","g1g3","g1g4","g1g5","g1g6","g1g7","g1g8","g1h1","g1f1","g1e1","g1d1","g1c1","g1b1","g1a1"],"mate":"a3h3"},{"board":"111111111Q11111111111111111111R1111111111111111111111111k1111K11","moves":["b7a8","b7b8","b7c8","b7c7","b7d7","b7e7","b7f7","b7g7","b7h7","b7c6","b7d5","b7e4","b7f3","b7g2","b7h1","b7b6","b7b5","b7b4","b7b3","b7b2","b7b1","b7a6","b7a7","g5g6","g5g7","g5g8","g5h5","g5g4","g5g3","g5g2","g5g1","g5f5","g5e5","g5d5","g5c5","g5b5","g5a5","f1e2","f1f2","f1g2","f1g1","f1e1"],"mate":"g5a5"},{"board":"11111111111R111111111111111111K1111111111111111kR111111111111111","moves":["d7d8","d7e7","d7f7","d7g7","d7h7","d7d6","d7d5","d7d4","d7d3","d7d2","d7d1","d7c7","d7b7","d7a7","g5f6","g5g6","g5h6","g5h5","g5f4","g5f5","a2a3","a2a4","a2a5","a2a6","a2a7","a2a8","a2b2","a2c2","a2d2","a2e2","a2f2","a2g2","a2h2","a2a1"],"mate":"d7d3"},{"board":"1K1111111111111111111111111111111111111111111R111R1111111111111k","moves":["b8c8","b8c7","b8b7","b8a7","b8a8","f3f4","f3f5","f3f6","f3f7","f3f8","f3g3","f3h3","f3f2","f3f1","f3e3","f3d3","f3c3","f3b3","f3a3","b2b3","b2b4","b2b5","b2b6","b2b7","b2c2","b2d2","b2e2","b2f2","b2g2","b2h2","b2b1","b2a2"],"mate":"f3f1"},{"board":"111R111111111111111111111111111111111K1k1111111111111111111B1111","moves":["d8e8","d8f8","d8g8","d8h8","d8d7","d8d6","d8d5","d8d4","d8d3","d8d2","d8c8","d8b8","d8a8","f4e5","f4f5","f4f3","f4e3","f4e4","d1c2","d1b3","d1a4","d1e2","d1f3","d1g4","d1h5"],"mate":"d8h8"},{"board":"11111111K111111111111Q111k111111111R1111111111111111111111111111","moves":["a7a8","a7b8","a7b7","f6e7","f6d8","f6f7","f6f8","f6g7","f6h8","f6g6","f6h6","f6g5","f6h4","f6f5","f6f4","f6f3","f6f2","f6f1","f6e5","f6e6","f6d6","f6c6","f6b6","f6a6","d4d5","d4d6","d4d7","d4d8","d4e4","d4f4","d4g4","d4h4","d4d3","d4d2","d4d1","d4c4","d4b4","d4a4"],"mate":"f6b6"},{"board":"11Q1111111111111111111111111111111111111111111111111kBK111111111","moves":["c8d8","c8e8","c8f8","c8g8","c8h8","c8d7","c8e6","c8f5","c8g4","c8h3","c8c7","c8c6","c8c5","c8c4","c8c3","c8c2","c8c1","c8b7","c8a6","c8b8","c8a8","f2e3","f2d4","f2c5","f2b6","f2a7","f2g3","f2h4","f2g1","f2e1","g2g3","g2h3","g2h2","g2h1","g2g1"],"mate":"c8c2"},{"board":"111111111111111111111111111111R111111111111K1111111Q11111111111k","moves":["g5g6","g5g7","g5g8","g5h5","g5g4","g5g3","g5g2","g5g1","g5f5","g5e5","g5d5","g5c5","g5b5","g5a5","d3c4","d3d4","d3e4","d3e3","d3e2","d3c2","d3c3","d2c3","d2b4","d2a5","d2e3","d2f4","d2e2","d2f2","d2g2","d2h2","d2e1","d2d1","d2c1","d2c2","d2b2","d2a2"],"mate":"d2g2"},{"board":"111111111111K111111111111111111111Q11111111111111111111R111k1111","moves":["e7d8","e7e8","e7f8","e7f7","e7f6","e7e6","e7d6","e7d7","c4b5","c4a6","c4c5","c4c6","c4c7","c4c8","c4d5","c4e6","c4f7","c4g8","c4d4","c4e4","c4f4","c4g4","c4h4","c4d3","c4e2","c4f1","c4c3","c4c2","c4c1","c4b3","c4a2","c4b4","c4a4","h2h3","h2h4","h2h5","h2h6","h2h7","h2h8","h2h1","h2g2","h2f2","h2e2","h2d2","h2c2","h2b2","h2a2"],"mate":"c4f1"},{"board":"11k111111111111111K1111111111111111N1111111111111111111R11111111","moves":["c6d6","c6d5","c6c5","c6b5","c6b6","d4b5","d4e6","d4f5","d4f3","d4e2","d4c2","d4b3","h2h3","h2h4","h2h5","h2h6","h2h7","h2h8","h2h1","h2g2","h2f2","h2e2","h2d2","h2c2","h2b2","h2a2"],"mate":"h2h8"},{"board":"11111111111111111Q1111111111111R11111111111111111111111111k1K111","moves":["b6a7","b6b7","b6b8","b6c7","b6d8","b6c6","b6d6","b6e6","b6f6","b6g6","b6h6","b6c5","b6d4","b6e3","b6f2","b6g1","b6b5","b6b4","b6b3","b6b2","b6b1","b6a5","b6a6","h5h6","h5h7","h5h8","h5h4","h5h3","h5h2","h5h1","h5g5","h5f5","h5e5","h5d5","h5c5","h5b5","h5a5","e1e2","e1f2","e1f1"],"mate":"h5c5"},{"board":"111111K11111111111111111111Q11111111111N1111111111111111111111k1","moves":["g8h8","g8h7","g8g7","g8f7","g8f8","d5c6","d5b7","d5a8","d5d6","d5d7","d5d8","d5e6","d5f7","d5e5","d5f5","d5g5","d5h5","d5e4","d5f3","d5g2","d5h1","d5d4","d5d3","d5d2","d5d1","d5c4","d5b3","d5a2","d5c5","d5b5","d5a5","h4f5","h4g6","h4g2","h4f3"],"mate":"d5g2"},{"board":"1111111K111111111R111111111R11111111111111111111k111111111111111","moves":["h8h7","h8g7","h8g8","b6b7","b6b8","b6c6","b6d6","b6e6","b6f6","b6g6","b6h6","b6b5","b6b4","b6b3","b6b2","b6b1","b6a6","d5d6","d5d7","d5d8","d5e5","d5f5","d5g5","d5h5","d5d4","d5d3","d5d2","d5d1","d5c5","d5b5","d5a5"],"mate":"d5a5"},{"board":"1111111111111111111111111111111R11111111111BK11111111111111k1111","moves":["h5h6","h5h7","h5h8","h5h4","h5h3","h5h2","h5h1","h5g5","h5f5","h5e5","h5d5","h5c5","h5b5","h5a5","d3c4","d3b5","d3a6","d3e4","d3f5","d3g6","d3h7","d3e2","d3f1","d3c2","d3b1","e3d4","e3e4","e3f4","e3f3","e3f2"],"mate":"h5h1"},{"board":"111111k1111111111111NQ11111111111111111111111111111111111111K111","moves":["e6c7","e6d8","e6f8","e6g7","e6g5","e6f4","e6d4","e6c5","f6e7","f6d8","f6f7","f6f8","f6g7","f6h8","f6g6","f6h6","f6g5","f6h4","f6f5","f6f4","f6f3","f6f2","f6f1","f6e5","f6d4","f6c3","f6b2","f6a1","e1d2","e1e2","e1f2","e1f1","e1d1"],"mate":"f6g7"},{"board":"11111111111111R111111111111111111111111111111K1k1R11111111111111","moves":["g7g8","g7h7","g7g6","g7g5","g7g4","g7g3","g7g2","g7g1","g7f7","g7e7","g7d7","g7c7","g7b7","g7a7","f3e4","f3f4","f3f2","f3e2","f3e3","b2b3","b2b4","b2b5","b2b6","b2b7","b2b8","b2c2","b2d2","b2e2","b2f2","b2g2","b2h2","b2b1","b2a2"],"mate":"g7h7"},{"board":"1111k111111111Q11111111111111R11111111K1111111111111111111111111","moves":["g7f8","g7g8","g7h8","g7h7","g7h6","g7g6","g7g5","g7f6","g7e5","g7d4","g7c3","g7b2","g7a1","g7f7","g7e7","g7d7","g7c7","g7b7","g7a7","f5f6","f5f7","f5f8","f5g5","f5h5","f5f4","f5f3","f5f2","f5f1","f5e5","f5d5","f5c5","f5b5","f5a5","g4g5","g4h5","g4h4","g4h3","g4g3","g4f3","g4f4"],"mate":"f5f8"},{"board":"111111111111111111111111111111R111111111k1K11111111111N111111111","moves":["g5g6","g5g7","g5g8","g5h5","g5g4","g5g3","g5f5","g5e5","g5d5","g5c5","g5b5","g5a5","c3c4","c3d4","c3d3","c3d2","c3c2","g2e3","g2f4","g2h4","g2e1"],"mate":"g5a5"},{"board":"1111111111111111111111111111111111111111111111111KQ1R11111111k11","moves":["b2a3","b2b3","b2c3","b2c1","b2b1","b2a1","b2a2","c2b3","c2a4","c2c3","c2c4","c2c5","c2c6","c2c7","c2c8","c2d3","c2e4","c2f5","c2g6","c2h7","c2d2","c2d1","c2c1","c2b1","e2e3","e2e4","e2e5","e2e6","e2e7","e2e8","e2f2","e2g2","e2h2","e2e1","e2d2"],"mate":"c2d1"},{"board":"K11111111111111111111111111111R11111111111111111Q11111111111111k","moves":["a8b8","a8b7","a8a7","g5g6","g5g7","g5g8","g5h5","g5g4","g5g3","g5g2","g5g1","g5f5","g5e5","g5d5","g5c5","g5b5","g5a5","a2a3","a2a4","a2a5","a2a6","a2a7","a2b3","a2c4","a2d5","a2e6","a2f7","a2g8","a2b2","a2c2","a2d2","a2e2","a2f2","a2g2","a2h2","a2b1","a2a1"],"mate":"a2g2"},{"board":"11111111111111111111111111111111111111111111QK11111R111111k11111","moves":["e3d4","e3c5","e3b6","e3a7","e3e4","e3e5","e3e6","e3e7","e3e8","e3f4","e3g5","e3h6","e3f2","e3g1","e3e2","e3e1","e3d3","e3c3","e3b3","e3a3","f3e4","f3f4","f3g4","f3g3","f3g2","f3f2","f3e2","d2d3","d2d4","d2d5","d2d6","d2d7","d2d8","d2e2","d2f2","d2g2","d2h2","d2d1","d2c2","d2b2","d2a2"],"mate":"e3e1"},{"board":"11111111111111111111111111111111k11111K111111111N11111111Q111111","moves":["g4f5","g4g5","g4h5","g4h4","g4h3","g4g3","g4f3","g4f4","a2b4","a2c3","a2c1","b1b2","b1b3","b1b4","b1b5","b1b6","b1b7","b1b8","b1c2","b1d3","b1e4","b1f5","b1g6","b1h7","b1c1","b1d1","b1e1","b1f1","b1g1","b1h1","b1a1"],"mate":"b1b4"},{"board":"11k111111111111111111111B1111K1111111111111111Q11111111111111111","moves":["a5b6","a5c7","a5d8","a5b4","a5c3","a5d2","a5e1","f5e6","f5f6","f5g6","f5g5","f5g4","f5f4","f5e4","f5e5","g3f4","g3e5","g3d6","g3c7","g3b8","g3g4","g3g5","g3g6","g3g7","g3g8","g3h4","g3h3","g3h2","g3g2","g3g1","g3f2","g3e1","g3f3","g3e3","g3d3","g3c3","g3b3","g3a3"],"mate":"g3c7"}];
const {$,A,main,head,ic,modal,button,collectible,N,day,earn,finishQuest,notice,esc,dlg,put,get,route}=window.ED;
const items=[
 ['sudoku','Sudoku','Beş zorluk seviyesi','veri',sudoku],
 ['satranc','Günün matı','Beyaz oynar, tek hamle','satranc',mate],
 ['hafiza','Eşini bul','Sekiz çift, on altı kart','fotograf',memory],
 ['refleks','Yeşili yakala','Üç turun ortalaması','kosu',reflex],
 ['mantik','Dedektif masası','İpuçlarını birleştir','defter',logic],
 ['kultur','Bilgi turu','Tarih, bilim, felsefe','felsefe',quiz],
 ['kelime','Kelime yarışı','Türkçe ve İngilizce','gitar',words]];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let k=Math.floor((i+1)*Math.random());[a[k],a[i]]=[a[i],a[k]]}return a};
let timers=[],started=false,finished=false,id;
function later(fn,n){timers.push(setTimeout(fn,n))}
function stage(){
 timers.forEach(clearTimeout);timers=[];finished=false;started=false;
 const ix=items.findIndex(a=>a[0]===location.hash.slice(1));
 if(ix<0){
 main.innerHTML=head('OYUN SALONU','Zihin Atölyesi','Bir oyun seç. Her oyunun ilk başarılı turunda günde 25 XP kazan.')+'<div class="d-cards">'+items.map(([k,t,s,p],i)=>`<a href="#${k}" class="d-game"><img src="assets/img/${p}.webp" alt=""><div><span class="d-over">${s}</span><h2>${t}</h2></div></a>`).join('')+'<a class="d-game" href="oyun.html"><img src="assets/img/tramvay.webp" alt=""><div><span class="d-over">SOLO VE İSKELE YARIŞI</span><h2>Altın Toplayıcı</h2></div></a></div>';return
 }
 const [key,name,sub,,play]=items[ix];id=key;
 main.innerHTML=`<div class="d-arena"><div class="d-row"><a class="d-link" href="zihin.html">Tüm oyunlar</a><button id="resetgame" class="d-link">Yeniden başla</button></div>${head(sub,name,'')}<div id="field"></div><p id="flag" role="status"></p><div id="after" class="d-line"></div></div>`;
 $('#resetgame').onclick=stage;play($('#field'));window.scrollTo(0,0)
}
function say(s){$('#flag').textContent=s}
function win(s){
 if(finished)return;finished=true;say('✓ '+s);earn('zihin/'+id);
 const t=$('#after');t.append(button('Tekrar oyna',stage));collectible(6,t);
}
function sudoku(f){
 f.innerHTML='<div class="d-line"><select aria-label="Zorluk" id="difficulty">'+['Başlangıç','Kolay','Orta','Zor','Uzman'].map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select><button id="hint" class="d-link">İpucu</button><button id="check" class="d-link">Kontrol et</button></div><p>Her satır, sütun ve 3×3 kutuda 1’den 9’a her rakam bir kez yer almalı.</p><div class="sudoku"></div><div class="numkeys"></div>';
 let lv=Number(get('sudoku-lv',0))||0,selected,cells,ans;
 const sel=$('#difficulty');sel.value=String(Math.min(4,Math.max(0,lv)));
 function enter(v){
 if(finished||!selected)return;
 selected.textContent=v;selected.classList.remove('bad');if(cells.every((b,i)=>b.textContent===ans[i]))win('Sudoku tamamlandı.');
 }
 function draw(){
 finished=false;$('#after').replaceChildren();say('');selected=null;lv=+sel.value;put('sudoku-lv',lv);
 const board=$('.sudoku');board.replaceChildren();let pool=puzzles[lv],p=pool[(N+Number(get('sudoku-next',0)))%pool.length];ans=p[1];cells=p[0].split('').map((d,i)=>{
 const b=button(d==='0'?'':d,()=>{selected?.classList.remove('current');selected=b;b.classList.add('current')},'');
 b.setAttribute('aria-label',(1+Math.floor(i/9))+'. satır '+(1+i%9)+'. sütun');b.disabled=d!=='0';board.append(b);return b
 });cells.find(b=>!b.disabled).click()
 }
 sel.onchange=draw;draw();
 for(const v of '123456789×')$('.numkeys').append(button(v,()=>enter(v==='×'?'':v),''));
 f.onkeydown=e=>{if(e.target===sel)return;if(/^[1-9]$/.test(e.key))enter(e.key);else if(['Backspace','Delete','0'].includes(e.key))enter('')};
 $('#hint').onclick=()=>{if(finished)return;let i=cells.findIndex((b,i)=>b.textContent!==ans[i]);if(i<0)return;cells[i].click();enter(ans[i])};
 $('#check').onclick=()=>{let errors=0;cells.forEach((b,i)=>{let bad=!!b.textContent&&b.textContent!==ans[i];b.classList.toggle('bad',bad);if(bad)errors++});if(!finished)say(errors?errors+' kutuyu tekrar incele.':'Şu ana kadar doğru.')};
 $('#resetgame').onclick=()=>{put('sudoku-next',(Number(get('sudoku-next',0))+1)%4);draw()}
}
function mate(f){
 const g=chess[N%chess.length],pieces={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',k:'♚'},names={K:'beyaz şah',Q:'vezir',R:'kale',B:'fil',N:'at',k:'siyah şah'};
 f.innerHTML='<p>Beyaz taşı seç ve mat eden kareye dokun. Her İstanbul gecesinde yeni bir konum açılır.</p><div class="chess"></div><button id="clue-x" class="d-link">İpucu al</button>';
 let from='';const cells=[];
 g.board.split('').forEach((p,i)=>{
  const sq='abcdefgh'[i%8]+(8-(i>>3));const b=button(pieces[p]||'',()=>{
   if(finished)return;
   if(/[KQRNB]/.test(p)){from=sq;cells.forEach(c=>{c.classList.toggle('current',c===b);c.classList.toggle('legal',g.moves.includes(from+c.dataset.sq))});say(sq+' seçildi.');return}
   if(!from)return say('Önce beyaz bir taş seç.');
   if(from+sq===g.mate){
    const a=cells.find(c=>c.dataset.sq===from);b.textContent=a.textContent;a.textContent='';cells.forEach(c=>{c.classList.remove('legal','current');c.disabled=true});
    win('Mat! '+from+' → '+sq)
   }else say(g.moves.includes(from+sq)?'Geçerli hamle ama mat yok. Yeniden dene.':'Bu taş oraya gidemez.')
  },(i%8+(i>>3))%2?'dark':'light');
  b.setAttribute('aria-label',sq+' '+(names[p]||'boş'));b.dataset.sq=sq;$('.chess').append(b);cells.push(b)
 });$('#clue-x').onclick=()=>say('Matı '+g.mate.slice(0,2)+' karesindeki taş verir.')
}
function memory(f){
 f.innerHTML='<p>İkişer kart açarak özdeş şekilleri bul.</p><div class="memory"></div>';
 let first,lock=false,n=0,moves=0;shuffle([...('☀☂♫★♣♞⚓◆'.repeat(2))]).forEach((s,i)=>{
  const b=button('?',()=>{
  if(lock||finished||first===b||b.disabled)return;b.textContent=s;b.classList.add('open');b.setAttribute('aria-label',s);
  if(!first){first=b;return}moves++;
  if(b.textContent===first.textContent){first.disabled=b.disabled=true;first=null;n++;if(n===8)return win(moves+' hamlede sekiz çift.')}
  else{lock=true;later(()=>{[b,first].forEach(x=>{x.textContent='?';x.classList.remove('open');x.setAttribute('aria-label','Kapalı kart')});first=null;lock=false},710)}
  say(n+' / 8 çift · '+moves+' hamle')
  },'');b.setAttribute('aria-label','Kapalı kart '+(i+1));$('.memory').append(b)
 })
}
function reflex(f){
 let state=0,at,token=0,arr=[];
 f.innerHTML='<p>Başlat, sonra “Dokun” yazısını bekle. Üç geçerli turu tamamla.</p>';
 const b=button('Başlat',()=>{
 if(finished)return;
 if(!state){state=1;b.className='ref wait';b.textContent='Bekle…';let t=++token;
 later(()=>{if(t!==token)return;state=2;b.className='ref go';b.textContent='Dokun!';at=performance.now()},1300+Math.random()*2500);return}
 if(state===1){token++;say('Erken dokundun. Aynı turu yeniden başlat.')}
 else{arr.push(Math.round(performance.now()-at));say(arr.join(' · ')+' ms')}
 state=0;b.className='ref';b.textContent='Sonraki tur';
 if(arr.length===3){b.disabled=true;b.textContent=arr.join(' · ')+' ms';win('Ortalaman '+Math.round(arr.reduce((a,b)=>a+b)/3)+' ms.')}
 },'ref');f.append(b)
}
function choices(index,count,q,opts,answer,cb){
 $('#field').innerHTML=`<section class="d-panel"><span class="d-over">${index+1} / ${count}</span><h2>${esc(q)}</h2><div id="opts"></div></section>`;
 let done=false;
 shuffle(opts).forEach(t=>{const b=button(t,()=>{
 if(done||finished)return;done=true;const ok=t===answer;
 [...$('#opts').children].forEach(c=>{c.disabled=true;if(c.textContent===answer)c.classList.add('right')});
 if(!ok)b.classList.add('bad');cb(ok)
 },'d-opt');$('#opts').append(b)})
}
function round(list,pass){
 let i=0,score=0;
 function present(){
  const [q,a,...other]=list[i];
  choices(i,list.length,q,[a,...other],a,ok=>{
   score+=+ok;say(ok?'Doğru!':'Doğru cevap · '+a);
   $('#after').append(button(i+1===list.length?'Sonucu gör':'Devam et',()=>{
    $('#after').replaceChildren();say('');
    if(++i<list.length)return present();
    const msg=score+' / '+list.length+' doğru.';
    if(score>=pass)return win(msg);
    say(msg+' Puan almak için en az '+pass+' doğru gerekli.');$('#after').append(button('Bir daha dene',stage))
   }))
  })
 }present()
}
function logic(){
 const cases=[
 ['İskele kamerası durmuş. Deniz, Ece’den önce, Ali ise Deniz’den önce kapıdan geçti. İlk kim geçti?','Ali','Ece','Deniz'],
 ['Üç zarf var. Yalnızca bir ifade doğru. A “Bilet A’da”, B “Bilet A’da değil”, C “Bilet B’de değil” diyor. Bilet nerede?','B','C','A'],
 ['Kütüphane pazartesi kapalı. Bir tanık “Dün açıktı, yarın kapalı” diyor. Başka tatil yok. Bugün hangi gün?','Pazar','Salı','Cumartesi'],
 ['Dört anahtarın üstünde 3, 5, 8 ve 9 yazıyor. Doğru anahtar iki farklı anahtarın sayılarının toplamı. Hangisi?','8','5','9','3'],
 ['Siyah kutu yeşilden hafif. Beyaz, yeşilden ağır. Hangi kutu ortada tartılır?','Yeşil','Beyaz','Siyah'],
 ['Kule saati 12 dakika geri. Fotoğrafta 18.48 okunuyor. 19.05 vapuruna kaç dakika var?','5','17','29']];
 round(shuffle(cases).slice(0,3),3)
}
function quiz(){
 const q=[
 ['Diyojen hangi felsefe akımıyla tanınır?','Kinizm','Stoacılık','Epikürcülük'],
 ['Satrançta başlangıçta her oyuncunun kaç taşı vardır?','16','12','18'],
 ['İstanbul’un fethi hangi yıldaydı?','1453','1451','1517'],
 ['Dünya atmosferinde en bol bulunan gaz hangisi?','Azot','Oksijen','Hidrojen'],
 ['Bir geminin su üstünde kalmasına hangi kuvvet yardım eder?','Kaldırma kuvveti','Manyetik kuvvet','Sürtünme'],
 ['Platon’un hocası kimdi?','Sokrates','Aristoteles','Thales'],
 ['Antik Mısır’da hangi nehrin kıyısında tarım gelişti?','Nil','Tuna','Fırat'],
 ['Bir gitar telinin titreştiği kısmı aynı gerginlikte kısalırsa ses nasıl değişir?','Tizleşir','Kalınlaşır','Kaybolur'],
 ['Türkiye Cumhuriyeti hangi yılda ilan edildi?','1923','1919','1920'],
 ['Güneş’e en yakın gezegen hangisi?','Merkür','Venüs','Mars'],
 ['“Düşünüyorum, öyleyse varım” sözü kime ait?','Descartes','Kant','Hume'],
 ['Aristoteles’in hocası kimdi?','Platon','Herakleitos','Diyojen']];
 round(shuffle(q).slice(0,5),3)
}
function words(f){
 let list='harbour|liman,freight|navlun,notebook|defter,curtain|perde,curiosity|merak,tide|gelgit,memory|hafıza,voyage|yolculuk,compass|pusula,bridge|köprü,shadow|gölge,silence|sessizlik,anchor|çapa,passenger|yolcu,ticket|bilet,dawn|şafak,sunset|gün batımı,lighthouse|deniz feneri,window|pencere,rain|yağmur,light|ışık,guitar|gitar,stage|sahne,book|kitap'.split(',').map(x=>x.split('|'));
 f.innerHTML='<p>30 saniyede en az 5 doğru yap. İki kişi aynı cihazda sırayla yarışabilir.</p><select id="lang" aria-label="Yön"><option>İngilizce → Türkçe</option><option>Türkçe → İngilizce</option></select><div id="startword" class="d-line"></div>';
 let first=0,dir;
 function play(two,player){
  let i=0,score=0,deck=shuffle(list),end=performance.now()+30000,done=false;
  function stop(){
   if(done)return;done=true;f.replaceChildren();say('');
   if(two&&player===1){first=score;f.append(button('2. oyuncu başlasın · İlk skor '+first,()=>play(true,2)));return}
   const msg=two?'1. oyuncu '+first+' · 2. oyuncu '+score+' · '+(first===score?'Berabere':(first>score?1:2)+'. oyuncu kazandı'):score+' doğru.';
   if(Math.max(first,score)>=5)win(msg);else{say(msg+' En az 5 doğruyla tekrar dene.');f.append(button('Tekrar',stage))}
  }
  function timer(){if(done)return;let t=Math.ceil((end-performance.now())/1000);if(t<=0)return stop();say(t+' sn · '+score+' doğru');later(timer,200)}
  function q(){if(i===deck.length)return stop();const a=deck[i],opts=shuffle(list.filter(x=>x!==a)).slice(0,3);choices(i,deck.length,a[dir],[a,...opts].map(x=>x[1-dir]),a[1-dir],ok=>{if(performance.now()>=end)return stop();if(ok)score++;i++;later(()=>{if(!done)q()},420)})}
  timer();q()
 }
 for(const two of [false,true])$('#startword').append(button(two?'İki kişi':'Tek kişi',()=>{dir=$('#lang').selectedIndex;play(two,1)}))
}
addEventListener('hashchange',stage);stage();

})();