// ホットアップルパイ ツッコミ道場
// ボケ: ゴチャゴチャ（録音した声、なければ読み上げ）／ツッコミ: 声を拍に乗せる路地裏音ゲー。上手い下手は声の大きさ・ノリ（拍）・キレで決まる
// ネタは FILE 26「国策プロパガンダ漫才」（manzai-propaganda.js）の台本から。honke（本家のツッコミ）は正解扱いせず、ゲームには出さない

const ROUNDS=[
 {point:'夫婦漫才の名前が「ふやすで（増税）・はらうで（払う）」',boke:'夫婦漫才のキャラ、名前なんやっけ。「ふやすで・はらうで」やった？',
  honke:'勝手に名前つけるな！ 予算組む側と払う側でコンビ組ますな！',
  oshii:'いや、そういう名前のコンビは実際にはおらんと思うで。',
  suberi:'ええ名前やん。覚えやすいわ。'},
 {point:'さっき謝ってた会社が、すぐCMで「明るい未来」',boke:'ニュースで企業が頭下げて、CMで同じ名前が「明るい未来をお届けします」。',
  honke:'未来より、さっきの説明届けてくれ。',
  oshii:'謝ったすぐ後に宣伝するのは、ちょっとどうかと思うな。',
  suberi:'明るい未来、届いたらええな。'},
 {point:'国が漫才を「発注」して、会社が「納品」？',boke:'国が仕事を発注して、会社が漫才を納品して、俺らに時事ネタが納品される。',
  honke:'最後の発注だけ誰もしてへん。',
  oshii:'俺らのとこまで回ってくるのは、なんか違う気がするな。',
  suberi:'物流がしっかりしてるんやな。'},
 {point:'風刺なのに、政策が「提供」スポンサーになってる',boke:'「この風刺は、ご覧の政策の提供でお送りしております」。',
  honke:'協賛みたいに読むな！ 勝手にツッコんでるだけや！',
  oshii:'そんなアナウンス、どこからも頼まれてへんで。',
  suberi:'ご覧の政策、ありがとうございます。'},
 {point:'自分でエントリーして、自分で取り消す一人二役',boke:'「主催者さんをいじるネタです」「はい、エントリー取り消しとこ」。一人二役。',
  honke:'その一人芝居を、まずやめろ。',
  oshii:'受付の人の気持ちまで、勝手に想像せんでええ。',
  suberi:'一人二役うまいな。声色ちゃんと変えて。'},
 {point:'主催者になったとたん「いじったら出禁」',boke:'ほな、俺が主催者やな。フラッフィー、俺いじったら出禁。',
  honke:'作って三秒で、さっきのお前が怖がってた舞台にするな！',
  oshii:'それはずるいやろ、主催者が出禁にするんは。',
  suberi:'はい、いじりません。'},
 {point:'防衛の話を、ゆるい関西弁で軽〜く',boke:'親しみやすい関西弁で、防衛力を強化しましょか〜。',
  honke:'たこ焼きの追加注文みたいに言うな。',
  oshii:'関西弁にしても、話の中身は軽くならへんで。',
  suberi:'関西弁やと親しみやすいなあ。'},
 {point:'「せやな」しか言わへん二人をコンビと呼ぶ？',boke:'「必要なんや」「せやな」「増やそか」「せやな」。',
  honke:'それコンビやない。承認ボタンが二個あるだけや。',
  oshii:'片方くらい「待て」て言わなあかんやろ。',
  suberi:'テンポええな、そのコンビ。'},
 {point:'戦車を「安心グッズ」呼ばわり',boke:'玄関に「安心グッズ」置いたんです、って戦車停めたら？',
  honke:'隣人は商品名より砲身を見るわ。',
  oshii:'戦車はグッズとは呼ばんやろ。',
  suberi:'安心やな。それやったら泥棒も来えへんわ。'},
 {point:'見積もりもリスクも見せて、漫才だけ別料金',boke:'見積もり見せて、リスク説明して、漫才だけ別料金にして。',
  honke:'そこだけ返品する気満々やないか！',
  oshii:'漫才だけ別料金って、どういう契約やねん。',
  suberi:'見積もり大事やもんな。'},
 {point:'頼んでへんのに「ご予算、追加しときますね〜」',boke:'ほな俺らも、分かりやすい国防漫才を。「ご予算、追加しときますね〜」。',
  honke:'頼んでへん！ 国民の同意を、お通し扱いすな！',
  oshii:'勝手に追加すんのはあかんやろ。',
  suberi:'ほな、お願いしよかな。'}
];
const FINAL={point:'国は好き。でも自分へのツッコミは……受け入れへん？',boke:'せやった。国は好き。でも俺へのツッコミは……。',
 honke:'そこも受け入れろ！ もうええわ！',
 oshii:'ツッコミも受け入れなあかんで。ほな終わろか。',
 suberi:'ほな、ツッコむのやめとくわ。'};
const ROUND_COUNT=8; // 7問＋締め


// 漫才の全セリフ（manzai-propaganda.js と同じ並び）。偶数＝ゴチャゴチャ、奇数＝フラッフィー
// ツッコミどころ（TURN_AT の行）だけプレイヤーの番。そのフラッフィーの本家セリフは流さない
const SCRIPT=["政府広報まで漫才始めたんやって。俺ら、商売敵が国になったで。","競争相手の予算だけ桁が違うわ。","夫婦漫才のキャラ、名前なんやっけ。「ふやすで・はらうで」やった？","勝手に名前つけるな！ 予算組む側と払う側でコンビ組ますな！ 安全保障を説明する政府広報の話や。","これ、第1話で俺らが言うてたやつやん。「番組の提供とネタの提供元が同じ名前」。","スポンサーの不祥事も時事漫才でいじる、いう話やったな。","ニュースで企業が頭下げて、CMで同じ名前が「明るい未来をお届けします」。","未来より、さっきの説明届けてくれ。","今回は、漫才を作った会社が、その漫才のニュースでいじられる側になっとる。","テレビのスポンサーと同じ契約いう意味やないけど、金を出す側、作る側、ツッコまれる側の距離が近いな。","国が仕事を発注して、会社が漫才を納品して、俺らに時事ネタが納品される。","最後の発注だけ誰もしてへん。","「この風刺は、ご覧の政策の提供でお送りしております」。","協賛みたいに読むな！ 勝手にツッコんでるだけや！","第1話の伏線、国の予算で回収してくれたん？","俺らには一円も来てへん！ ネタの仕入れ先が壮大なだけや！","でもその会社って、漫才の賞レースを主催する側でもあるやん。","テレビ局と一緒に、大きな大会も開いてるな。","そら俺やったら怖いわ。主催する側いじったら、出禁になるやん！","なるって決めつけるな！ 今、お前の想像で受付閉めたやろ。","ネタを書く前に「これ言うても出してもらえるかな」って、頭の中で予選始まってまう。","自分で自分を一回戦落ちにしてるやん。","「主催者さんをいじるネタです」「はい、エントリー取り消しとこ」。一人二役。","その一人芝居を、まずやめろ。","でも別に、あの舞台に出んでも、自分らで場所作ったらええやんって。","せやから、ここ作ったんやろ！ 第1話で時事漫才やる言うて！","審査員の顔色より、お客さんの顔が見える場所。","ええやん。よその舞台を目指す人は目指したらええ。俺らはここで喋れる。","もう、出禁が怖ない。俺ら、入口から作ったから。","せや。借りた舞台の空気が気になるなら、自分らで幕開けたらええ。","ほな、俺が主催者やな。フラッフィー、俺いじったら出禁。","作って三秒で、さっきのお前が怖がってた舞台にするな！","俺らにも来るかな。「ゴチャゴチャさん、国の話を分かりやすく」。","お前はまず自分の名前を整理せえ。","親しみやすい関西弁で、防衛力を強化しましょか〜。","たこ焼きの追加注文みたいに言うな。","中身は軍事、口当たりはお茶の間。","砂糖まぶしても、予算の桁は減らへんぞ。","俺には説明いうより、結論まで手ぇ引いて連れてく感じに見える。","ほな漫才やったら、途中でちゃんとツッコまな。","「必要なんや」「せやな」「増やそか」「せやな」。","それコンビやない。承認ボタンが二個あるだけや。","X見たら怒ってる人もおるやん。親しみを届けたら、警戒心が返送されてきた。","ただ、タイムラインを国民全員の挙手に数えるなよ。","でも俺、国は好きやで。防衛産業が儲かるのも、内心ええやんって思ってる派。","ほな、さっきから何に怒ってんねん。","あの漫才で俺を丸め込めると思われてること。","政策より、客としてナメられたことに怒ってたんか！","国のこと考えてるし、産業も育ってほしい。でも笑いの好みまで国に任せてへん。","防衛には賛成する部分あるけど、そのボケには賛成できません、と。","せや。「国を守るためです」言われても、つまらん漫才まで守備範囲に入れんといて。","お笑いの評価だけ、専守防衛やな。","俺らの方が見た目も喋りもクールやし。","全身緑の毛玉が、防衛政策から自分の宣伝に着地すな。","でも「防衛産業」って呼んだら、軍需産業やなくなるん？","軍向けの兵器や装備を作る部分は重なる。名前を柔らかくしても製品は変わらん。","国内では「守る備え」。外から見たら「あっち、軍備増やしとる」。","そう受け取られることはある。目的の説明と、相手の受け止めは別や。","玄関に「安心グッズ」置いたんです、って戦車停めたら？","隣人は商品名より砲身を見るわ。","向こうも安心のために戦車買う。こっちは不安になってもう一台。","全員「安心」を買って、町内いちばん落ち着かへん。","せやから俺は、防衛産業は応援するけど、名前だけでリスクが消えるとは思ってへん。","それは両立するわ。応援するからこそ、何をどこまでやるんか聞いたらええ。","軍需メーカーは緊張が高まって注文増えたら儲かる場合があるやろ。","せやから、契約と政治への働きかけと、誰が利益を得るかを見る意味がある。","首相の顔だけ替えて、請求書の宛先がずっと同じやったら？","顔写真だけ更新される定期購入か。そこを調べるのが大事やな。","政府批判するより、メーカーに質問した方がええ時もある。","両方に聞けるやろ。どっちか一社しかレビュー書けへん通販ちゃうぞ。","産業が儲かるのはええ。でも「誰が、何で儲かるか」は聞きたい。","応援と白紙委任は違うからな。","見積もり見せて、リスク説明して、漫才だけ別料金にして。","そこだけ返品する気満々やないか！","広報の仕事って、国から金もらえたら何でもやるんかな。","動機も金額も確認せんと決めつけるな。受託した内容と、実際の説明を批評せえ。","ほな架空の俺の話。国を守る案件です！ 守るのは当社の売上です！","今、守備範囲が会社の玄関まで縮んだぞ。","親しみやすくして炎上したら、国も会社も評判損して、誰が得すんねん。","広報の成果は再生数だけやないからな。納得したか、信頼したかや。","俺ら、あんな炎上まねできひんな。","再現しようとすな。漫才の目標を火災報知器にするな。","国も好き。産業が儲かるのもええ。けど、広報にツッコむ場所も欲しい。","せやからこの舞台や。賛成してる奴まで黙らせたら、もう客席やなくて点呼や。","ほな俺らも、分かりやすい国防漫才を。「ご予算、追加しときますね〜」。","頼んでへん！ 国民の同意を、お通し扱いすな！","でも国防は冗談ちゃうからな。","せや。せやから漫才にしても、疑問まで笑い飛ばしたらあかん。","最後に、俺が作った理解度チェック。「国は好きですか」「はい」。「防衛産業の利益は」「ええやん」。","ほな「この漫才は面白かったですか」。","「いいえ」。","そこだけ別々に答えられてええねん！","えっ、俺らの漫才のアンケートやったん？ ほな「いいえ」は出禁。","また入口閉めんな！ 自分らで作った舞台やろ！","せやった。国は好き。でも俺へのツッコミは……。","そこも受け入れろ！ もうええわ！"];
const TURN_AT=[3,7,11,13,23,31,35,41,59,73,85];
ROUNDS.forEach((r,i)=>r.at=TURN_AT[i]);FINAL.at=95;
ROUNDS[0].tail='安全保障を説明する政府広報の話や。'; // ツッコミのあと、フラッフィーが続けて言う

// ================= 基本 =================
const PICK={honke:{pts:50,name:'本家'},oshii:{pts:25,name:'惜しい'},suberi:{pts:0,name:'スベり'}};
const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const until=perf=>sleep(Math.max(0,perf-performance.now()));
const IMG={gocha:'assets/puppet/gocha_idle_x.png',gochaHit:'assets/puppet/gocha_hit_cut.png',
 fluffy:'assets/puppet/fluffy_official.png',fluffyHit:'assets/puppet/fluffy_tsukkomi_cut.png'};

let pos=0,guideSeen=false,roundToken=0,mode='tap',rounds=[],index=0,total=0,maxTotal=0,combo=0,maxCombo=0,best=null;
let inRound=false,vibe=2,siren=0,comeback=false,puris=[],bonusPts=0;
const VIBE=['冷えてる','ぼちぼち','温まってきた','大盛り上がり'];
const BASE_BPM=150;

// ================= 読み上げ =================
function voice(character){
 const v=(window.speechSynthesis?.getVoices()||[]).filter(x=>x.lang.toLowerCase().startsWith('ja'));
 if(character==='fluffy'){const m=v.find(x=>/otoya|hattori|ichiro|keita|male|男性/i.test(x.name));if(m)return m}
 return v.find(x=>/kyoko/i.test(x.name))||v[0]||null;
}
function say(character,text,pitch,rate){
 const synth=window.speechSynthesis;
 if(!synth)return sleep(Math.max(900,text.length*110));
 return new Promise(resolve=>{
  const u=new SpeechSynthesisUtterance(text);
  u.lang='ja-JP';u.voice=voice(character);
  u.rate=rate??(character==='gocha'?1.15:1.0);
  u.pitch=pitch??(character==='gocha'?1.4:1.08);
  let done=false;const finish=()=>{if(!done){done=true;resolve()}};
  u.onend=finish;u.onerror=finish;
  setTimeout(finish,Math.max(2500,text.length*220));
  synth.speak(u);
 });
}


// ================= 録音した声（AI Studio などで作った音声があれば、読み上げの代わりに使う） =================
// assets/voice/index.json に ["gocha_r01.wav","fluffy_r01_honke.wav",...] のように並べる
ROUNDS.forEach((r,i)=>r.id='r'+String(i+1).padStart(2,'0'));FINAL.id='final';
let voiceList=null;
const voiceReady=fetch('assets/voice/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(l=>voiceList=new Set(l));
const voiceBuf={};
function voiceFile(name){
 if(!voiceList||!voiceList.has(name))return null;
 voiceBuf[name]??=fetch('assets/voice/'+name).then(r=>r.arrayBuffer()).then(a=>ctx().decodeAudioData(a)).catch(()=>null);
 return voiceBuf[name];
}
let curSrc=null,skipLine=null;
// iPhone: 読み上げは最初の1回をタップの中で鳴らしておかないと出ない
document.addEventListener('click',()=>{try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}},{once:true,capture:true});
// 台本の1行を読む（タップでとばせる）
async function sayLine(i,token){
 const who=i%2===0?'gocha':'fluffy',text=SCRIPT[i];
 showLine(who,text);
 const el=who==='gocha'?$('gochaImg'):$('fluffyImg');el.classList.add('talk');
 const r=ROUNDS.find(x=>x.at-1===i)||(FINAL.at-1===i?FINAL:null);
 const lineFile=k=>{const rr=ROUNDS.find(x=>x.at-1===k)||(FINAL.at-1===k?FINAL:null);return k%2===0&&rr?`gocha_${rr.id}.wav`:`line_${String(k).padStart(2,'0')}.mp3`};
 const file=lineFile(i);
 for(const k of [i+1,i+2])if(k<SCRIPT.length)voiceFile(lineFile(k)); // 次のセリフを先読み
 await Promise.race([speak(who,file,text),new Promise(res=>skipLine=res)]);
 skipLine=null;el.classList.remove('talk');
 if(token===roundToken)await sleep(220);
}
function skipNow(){if(!skipLine)return;try{speechSynthesis.cancel()}catch(e){}try{curSrc&&curSrc.stop()}catch(e){}curSrc=null;skipLine()}
async function speak(character,file,text,pitch,rate){
 const p=voiceFile(file);const buf=p&&await p;
 if(!buf)return say(character,text,pitch,rate);
 const c=ctx(),s=c.createBufferSource(),g=c.createGain();
 s.buffer=buf;s.playbackRate.value=character==='fluffy'?Math.min(1.5,pitch?pitch/1.08:1):1;g.gain.value=1.1;
 s.connect(g);g.connect(sfxBus);s.start();curSrc=s;
 return sleep(buf.duration/s.playbackRate.value*1000+80);
}

// ================= 音の土台 =================
let audioCtx=null,master=null,bgmBus=null,bgmFilter=null,sfxBus=null,sirenNodes=null;
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
function unlockAudio(){const c=ctx();if(!c)return;const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}
document.addEventListener('pointerdown',unlockAudio,{once:true,capture:true});
function ctx(){
 if(!audioCtx){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  audioCtx=new C();
  master=audioCtx.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=4;master.connect(audioCtx.destination);
  bgmFilter=audioCtx.createBiquadFilter();bgmFilter.type='lowpass';bgmFilter.frequency.value=18000;bgmFilter.connect(master);
  bgmBus=audioCtx.createGain();bgmBus.gain.value=0;bgmBus.connect(bgmFilter);
  sfxBus=audioCtx.createGain();sfxBus.gain.value=1;sfxBus.connect(master);
 }
 if(audioCtx.state==='suspended')audioCtx.resume();
 return audioCtx;
}
function noise(at,dur,gain,freq,q=.8,dest,type='bandpass'){
 const c=ctx();if(!c)return;
 const n=Math.max(1,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.6);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=buf;f.type=type;f.frequency.value=freq;f.Q.value=q;
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
 s.connect(f);f.connect(g);g.connect(dest||sfxBus);s.start(at);s.stop(at+dur+.02);
}
function tone(at,freq,dur,gain,type='sine',dest){
 const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,at);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
 o.connect(g);g.connect(dest||sfxBus);o.start(at);o.stop(at+dur+.02);
}
// 判定ごとにハリセンの音が変わる
function harisenSnd(key){
 const c=ctx();if(!c)return;const t=c.currentTime;
 if(key==='perfect'){noise(t,.07,1.3,4200,1.4);tone(t,2600,.05,.25,'square');noise(t+.01,.05,.7,7500,2);noise(t+.02,.35,.25,9000,.7,null,'highpass')}
 else if(key==='great'){noise(t,.14,1,2600,1.1);noise(t+.012,.1,.7,800,1);noise(t+.03,.22,.25,5200,2)}
 else if(key==='good'){noise(t,.16,.8,1400,1);noise(t,.12,.5,600,1)}
 else{noise(t,.3,.9,380,.7,null,'lowpass');tone(t,85,.25,.3)}
}
function laugh(level){
 const c=ctx();if(!c||level<=0)return;
 const t0=c.currentTime+.05,len=[0,.8,1.6,2.8][level],people=[0,3,8,16][level];
 for(let p=0;p<people;p++){
  const base=450+Math.random()*800,start=t0+Math.random()*.3;
  for(let t=start;t<t0+len*(.55+Math.random()*.45);t+=.12+Math.random()*.07)noise(t,.09,.045+.03*level,base+Math.random()*160,4);
 }
}
function airhorn(){
 const c=ctx();if(!c)return;const t=c.currentTime;
 [[0,.12],[.16,.12],[.32,.7]].forEach(([d,len])=>{
  [466,470,587,592].forEach(f=>{
   const o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();
   o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t+d);o.frequency.linearRampToValueAtTime(f,t+d+.05);
   lp.type='lowpass';lp.frequency.value=2400;
   g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.06,t+d+.02);g.gain.setValueAtTime(.06,t+d+len-.03);g.gain.exponentialRampToValueAtTime(.0001,t+d+len);
   o.connect(lp);lp.connect(g);g.connect(sfxBus);o.start(t+d);o.stop(t+d+len+.02);
  });
 });
}
function hue(){const c=ctx();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.type='sine';o.frequency.setValueAtTime(1400,t);o.frequency.exponentialRampToValueAtTime(300,t+1.1);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.08,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+1.2);
 o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+1.25)}
function scratch(){const c=ctx();if(!c)return;const t=c.currentTime;
 const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(60,t+.35);
 g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.38);o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+.4);noise(t,.3,.2,1200,.6)}
function shutterSnd(){const c=ctx();if(!c)return;const t=c.currentTime;noise(t,.03,.6,3000,1);noise(t+.07,.05,.5,2200,1);tone(t+.12,1800,.12,.08)}
function boing(){const c=ctx();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(520,t+.18);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);
 o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+.32);noise(t,.08,.6,500,1)}
function clang(){const c=ctx();if(!c)return;const t=c.currentTime;[620,930,1410].forEach(f=>tone(t,f,.35,.07,'triangle'));noise(t,.1,.6,2500,1)}

// サイレン（遠く→近く）
function sirenInit(){
 const c=ctx();if(!c||sirenNodes)return;
 const o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),lp=c.createBiquadFilter(),g=c.createGain();
 o.type='triangle';o.frequency.value=820;lfo.frequency.value=.42;lg.gain.value=210;lfo.connect(lg);lg.connect(o.frequency);
 lp.type='lowpass';lp.frequency.value=500;g.gain.value=0;o.connect(lp);lp.connect(g);g.connect(master);o.start();lfo.start();
 sirenNodes={g,lp};
}
function setSiren(n){
 siren=Math.max(0,Math.min(4,n));$('stage').dataset.siren=siren;
 if(!sirenNodes)return;const t=audioCtx.currentTime;
 sirenNodes.g.gain.setTargetAtTime([0,.012,.03,.06,.1][siren],t,.6);
 sirenNodes.lp.frequency.setTargetAtTime([400,800,1600,3200,5000][siren],t,.6);
}

// ================= BGM: 漫画サイトの曲（拍を測ってある）＋予備のシンセ・ユーロ =================
const TRACKS=[
 {name:'Purun Purip Rappa',sub:'Retro Cute Anime OP Mix',src:'assets/bgm/purun-retro-anime.mp3',bpm:138.009,beat0:.2039,loop:[8,136]},
 {name:'Purun Purip Rappa',sub:'Retro Cute Anime OP Mix (Alt)',src:'assets/bgm/purun-retro-anime-2.mp3',bpm:137.069,beat0:.2792,loop:[32,160]},
 {name:'横丁ユーロ',sub:'シンセ BPM150',synth:true,bpm:150},
];
const bufCache={};
async function loadTrack(tr){
 if(tr.synth)return null;
 if(!bufCache[tr.src])bufCache[tr.src]=fetch(tr.src).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(a=>ctx().decodeAudioData(a));
 return bufCache[tr.src];
}
const CH=[[57,60,64],[53,57,60],[55,59,62],[57,60,64]]; // Am F G Am
const LEAD=[76,0,76,74,76,0,79,0,81,0,79,76,74,0,72,0, 72,0,72,74,77,0,76,0,74,0,72,0,69,0,72,0,
 74,0,74,76,79,0,81,0,83,0,81,79,76,0,74,0, 76,0,79,0,81,0,84,0,83,81,79,76,81,0,0,0];
const mtof=m=>440*Math.pow(2,(m-69)/12);
let trackIx=0;
let bgm={on:true,playing:false,track:null,src:null,base:150,bpm:150,spb:.4,aT:0,aB:0,next:0,step:0,nb:0,timer:null,level:2,beats:[],pend:null,frozen:false,vol:.5};
const spb=()=>bgm.spb,stp=()=>bgm.spb/4;
function kick(t,g=.95){const c=audioCtx,o=c.createOscillator(),v=c.createGain();
 o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(45,t+.1);
 v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(v);v.connect(bgmBus);o.start(t);o.stop(t+.3)}
function bassN(t,m){const c=audioCtx,o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain(),L=stp()*1.7;
 o.type='sawtooth';o.frequency.value=mtof(m);f.type='lowpass';f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(250,t+L);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.2,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+L);
 o.connect(f);f.connect(v);v.connect(bgmBus);o.start(t);o.stop(t+L+.02)}
function saw(t,m,len,g,bright=5200){const c=audioCtx,f=c.createBiquadFilter(),v=c.createGain();
 f.type='lowpass';f.frequency.setValueAtTime(bright,t);f.frequency.exponentialRampToValueAtTime(1200,t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.006);v.gain.setValueAtTime(g*.8,t+len*.7);v.gain.exponentialRampToValueAtTime(.0001,t+len);
 f.connect(v);v.connect(bgmBus);
 [-12,0,12].forEach(det=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+len+.02)})}
function scheduleStep(t,s){
 const bar=Math.floor(s/16),i=s%16,ch=CH[bar%4],lv=bgm.level,st=stp();
 if(i%4===0)kick(t);
 if(i%2===0)bassN(t,ch[0]-24+(i%4===2?12:0));            // オクターブで跳ねるベース
 noise(t,i%4===2?.1:.03,i%4===2?.08:.035,9000,.7,bgmBus,'highpass');
 if(i===4||i===12)noise(t,.15,.24,1800,.9,bgmBus);
 if(lv>=2){const n=LEAD[(bar%4)*16+i];if(n){let k=1;while(k<4&&LEAD[((bar%4)*16+i+k)%64]===0)k++;saw(t,n,st*k*.95,.042)}}
 if(lv>=3){if(i===0||i===6||i===10)ch.forEach(m=>saw(t,m+12,st*1.2,.018,3000));if(i===0&&bar%4===0)noise(t,1.2,.12,7000,.5,bgmBus,'highpass')}
 if(lv<=1&&i===0)saw(t,ch[0]+12,st*14,.016,1800);
}
const beatAt=k=>bgm.aT+(k-bgm.aB)*bgm.spb;
const nextBeatAfter=t=>bgm.aB+Math.ceil((t-bgm.aT)/bgm.spb-1e-6);
// テンポ変更は小節の頭で。曲のときは再生速度を上げる（声も高くなる＝暴走感）
function applyPend(k){
 const t=beatAt(k);bgm.aT=t;bgm.aB=k;bgm.bpm=bgm.pend;bgm.spb=60/bgm.pend;
 if(bgm.src)bgm.src.playbackRate.setValueAtTime(bgm.pend/bgm.base,t);
 bgm.pend=null;setTimeout(showBpm,Math.max(0,(t-audioCtx.currentTime)*1000));
}
function bgmTick(){
 const c=audioCtx,ahead=c.currentTime+.12;
 if(bgm.track.synth){
  while(bgm.next<ahead){
   if(bgm.step%4===0){const k=bgm.step/4;if(bgm.pend&&k%4===0)applyPend(k);bgm.beats.push({t:beatAt(k)})}
   scheduleStep(bgm.next,bgm.step);bgm.step++;bgm.next=beatAt(bgm.step/4);
  }
 }else{
  while(beatAt(bgm.nb)<ahead){
   if(bgm.pend&&bgm.nb%4===0)applyPend(bgm.nb);
   bgm.beats.push({t:beatAt(bgm.nb)});bgm.nb++;
  }
 }
}
async function bgmStart(){
 const c=ctx();if(!c)return;
 const want=TRACKS[trackIx];
 if(bgm.playing&&bgm.track===want)return;
 bgmStop();
 let buf=null;
 try{buf=await loadTrack(want)}catch(e){console.warn('BGM読み込み失敗→シンセに切替',e);trackIx=TRACKS.findIndex(x=>x.synth);return bgmStart()}
 const t=c.currentTime+.12;
 bgm.track=want;bgm.base=want.bpm;bgm.bpm=want.bpm;bgm.spb=60/want.bpm;bgm.pend=null;bgm.beats=[];
 if(want.synth){bgm.aT=t;bgm.aB=0;bgm.step=0;bgm.next=t}
 else{
  const s=c.createBufferSource();s.buffer=buf;s.loop=true;
  s.loopStart=want.beat0+want.loop[0]*bgm.spb;s.loopEnd=want.beat0+want.loop[1]*bgm.spb;
  s.connect(bgmBus);s.start(t);bgm.src=s;
  bgm.aT=t+want.beat0;bgm.aB=0;bgm.nb=0;
 }
 bgm.playing=true;showBpm();showTrack();
 bgm.timer=setInterval(bgmTick,25);requestAnimationFrame(beatLoop);sirenInit();
}
function bgmStop(){
 if(bgm.timer)clearInterval(bgm.timer);bgm.timer=null;
 if(bgm.src){try{bgm.src.stop()}catch{}bgm.src.disconnect();bgm.src=null}
 bgm.playing=false;
}
function showTrack(){const tr=TRACKS[trackIx];$('trackBtn').innerHTML=`♪ ${tr.name}<small>${tr.sub}</small>`}
function applyVol(ramp=.3){if(!bgmBus)return;const t=audioCtx.currentTime,songMul=bgm.track&&!bgm.track.synth?.85:1;
 const v=bgm.on?(bgm.frozen?bgm.vol*.18:bgm.vol)*songMul:0;
 bgmBus.gain.cancelScheduledValues(t);bgmBus.gain.setValueAtTime(bgmBus.gain.value,t);bgmBus.gain.linearRampToValueAtTime(v,t+ramp);applyFilter()}
function applyFilter(){if(!bgmFilter)return;const t=audioCtx.currentTime;bgmFilter.frequency.cancelScheduledValues(t);
 bgmFilter.frequency.setTargetAtTime(bgm.frozen?380:vibe===0?650:18000,t,bgm.frozen?.03:.2)}
function bgmLevel(lv,vol,ramp=.3){bgm.level=lv;bgm.vol=vol;applyVol(ramp)}
function freeze(on){bgm.frozen=on;applyVol(on?.05:.02);$('stage').classList.toggle('freeze',on)}
function setBpm(b){b=Math.round(Math.max(bgm.base,Math.min(bgm.base+36,b))*100)/100;if(Math.abs(b-bgm.bpm)>.01)bgm.pend=b;else bgm.pend=null}
function showBpm(){const el=$('bpm');el.textContent=Math.round(bgm.bpm)+'BPM';el.classList.toggle('hot',bgm.bpm>bgm.base+.5);
 document.documentElement.style.setProperty('--beat',bgm.spb+'s')}
function ctxToPerf(t){
 const ts=audioCtx.getOutputTimestamp?.();
 if(ts&&ts.performanceTime)return ts.performanceTime+(t-ts.contextTime)*1000;
 return performance.now()+(t-audioCtx.currentTime)*1000+(audioCtx.outputLatency||0)*1000;
}
function beatLoop(){
 if(!bgm.playing)return;
 const now=performance.now();
 while(bgm.beats.length&&ctxToPerf(bgm.beats[0].t)<=now){
  bgm.beats.shift();
  if(bgm.frozen)continue;
  document.body.classList.remove('beat');void document.body.offsetWidth;document.body.classList.add('beat');
  for(const id of ['gochaImg','fluffyImg'])$(id).animate([{scale:'1.04 .93'},{scale:'1 1'}],{duration:230,easing:'cubic-bezier(.2,1.4,.4,1)'});
 }
 requestAnimationFrame(beatLoop);
}

// ================= マイクと録音 =================
let analyser=null,levelBuf=null,micStream=null,recChunks=[],recOn=false;
const MIC_LAG=45;
async function openMic(){
 micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}});
 const c=ctx(),src=c.createMediaStreamSource(micStream);
 analyser=c.createAnalyser();analyser.fftSize=512;levelBuf=new Float32Array(analyser.fftSize);
 src.connect(analyser);window.__micSrc=src;window.Rec&&Rec.addMic(src);
 const proc=c.createScriptProcessor(2048,1,1),mute=c.createGain();mute.gain.value=0;
 proc.onaudioprocess=e=>{if(recOn)recChunks.push({t:performance.now(),d:new Float32Array(e.inputBuffer.getChannelData(0))})};
 src.connect(proc);proc.connect(mute);mute.connect(c.destination);
}
function level(){
 analyser.getFloatTimeDomainData(levelBuf);
 let s=0;for(const v of levelBuf)s+=v*v;
 return 20*Math.log10(Math.sqrt(s/levelBuf.length)+1e-6);
}
async function noiseFloor(ms=140){let sum=0,n=0;const end=performance.now()+ms;while(performance.now()<end){await sleep(10);sum+=level();n++}return sum/n}
const live={peak:-90};
async function listenAt(floor,targetPerf,openPerf,onHit){
 const threshold=Math.max(floor+14,-42);
 let onset=null,peak=-90,quietSince=null,attack=null,lastLoud=null;live.peak=-90;const trace=[];
 recChunks=[];recOn=true;
 while(true){
  await sleep(6);
  const now=performance.now(),db=level();
  $('meter').style.width=Math.max(0,Math.min(100,(db+60)/60*100))+'%';
  if(now<openPerf)continue;
  if(db>threshold){if(onset===null){onset=now-MIC_LAG;onHit(onset)}quietSince=null;peak=Math.max(peak,db);live.peak=peak;lastLoud=now;trace.push([now,db])}
  else if(onset!==null){quietSince??=now;if(now-quietSince>600)break}
  if(onset===null&&now>targetPerf+900)break;
  if(onset!==null&&now-onset>5000)break;
 }
 recOn=false;$('meter').style.width='0';
 let clip=null;
 if(onset!==null){
  const keep=recChunks.filter(x=>x.t>=onset-250);
  const len=keep.reduce((n,x)=>n+x.d.length,0);
  if(len){
   const c=ctx();clip=c.createBuffer(1,len,c.sampleRate);const out=clip.getChannelData(0);
   let o=0,mx=0;for(const x of keep){out.set(x.d,o);o+=x.d.length}
   for(const v of out)mx=Math.max(mx,Math.abs(v));
   if(mx>0)for(let i=0;i<out.length;i++)out[i]*=Math.min(4,.85/mx);
  }
 }
 recChunks=[];
 if(onset!==null){const a=trace.find(([t,d])=>d>=peak-6);attack=a?Math.max(0,a[0]-(onset+MIC_LAG)):400}
 const dur=onset!==null&&lastLoud?lastLoud-(onset+MIC_LAG):0;
 return {onset,peak,clip,attack,dur};
}

// ================= 変な声（リプレイ） =================
function impulse(sec,decay){
 const c=ctx(),n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay)}
 return b;
}
const FX={
 remix:{name:'DJリミックス',sub:'アンタの声で一曲できた'},
 hall:{name:'武道館エコー',sub:'客席一万人の響き',rate:1,build(c,inp,out){
  const dry=c.createGain();dry.gain.value=.7;const wet=c.createGain();wet.gain.value=1;const cv=c.createConvolver();cv.buffer=impulse(3.6,2.4);
  inp.connect(dry);dry.connect(out);inp.connect(cv);cv.connect(wet);wet.connect(out);return 3.6}},
 yamabiko:{name:'やまびこ',sub:'ツッコミが返ってくる〜',rate:1,build(c,inp,out){
  const d=c.createDelay(1);d.delayTime.value=spb()*.75;const fb=c.createGain();fb.gain.value=.55;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
  inp.connect(out);inp.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(out);return 2.4}},
 megaphone:{name:'センター街の拡声器',sub:'ご通行中のみなさま〜',rate:1,build(c,inp,out){
  const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=700;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
  const ws=c.createWaveShaper();const k=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;k[i]=Math.tanh(x*6)}ws.curve=k;
  const g=c.createGain();g.gain.value=.55;inp.connect(hp);hp.connect(ws);ws.connect(lp);lp.connect(g);g.connect(out);return .3}},
 helium:{name:'ヘリウム',sub:'風船吸うた？',rate:1.6,build(c,inp,out){inp.connect(out);return .1}},
 robot:{name:'ロボ声',sub:'感情、未搭載',rate:1,build(c,inp,out){
  const g=c.createGain();g.gain.value=0;const o=c.createOscillator();o.type='square';o.frequency.value=48;const og=c.createGain();og.gain.value=.9;
  o.connect(og);og.connect(g.gain);o.start();inp.connect(g);g.connect(out);return .2}},
 ojisan:{name:'しょんぼり',sub:'スロー再生…',rate:.68,build(c,inp,out){
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2500;inp.connect(lp);lp.connect(out);return .2}}
};
const FX_ORDER=['remix','hall','yamabiko','megaphone','helium','robot','ojisan'];
function fxFor(uke){return uke===3?'remix':uke===2?(Math.random()<.5?'yamabiko':'megaphone'):uke===1?'helium':(Math.random()<.5?'ojisan':'robot')}
let playing=[];
function stopPlaying(){for(const s of playing){try{s.stop()}catch{}}playing=[]}
function showFx(key){
 const fx=FX[key],st=$('fxstamp');st.innerHTML=`声チェンジ：${fx.name}<small>${fx.sub}</small>`;st.hidden=false;
 st.classList.remove('pop');void st.offsetWidth;st.classList.add('pop');
}
const comboPitch=()=>1+Math.min(combo,10)*.035; // コンボで声が上がる
function playClip(clip,key){
 const c=ctx();if(!c||!clip)return Promise.resolve();
 stopPlaying();showFx(key);
 if(key==='remix')return playRemix(clip);
 const fx=FX[key],src=c.createBufferSource(),out=c.createGain(),rate=fx.rate*comboPitch();
 src.buffer=clip;src.playbackRate.value=rate;out.gain.value=.95;
 const tail=fx.build(c,src,out);out.connect(sfxBus);
 playing.push(src);src.start();
 return sleep((clip.duration/rate+Math.min(tail,1.2))*1000);
}
function playRemix(clip){
 const c=ctx(),k=nextBeatAfter(c.currentTime+.05),t=beatAt(k),B=spb(),P=comboPitch();
 const out=c.createGain();out.gain.value=.95;
 const cv=c.createConvolver();cv.buffer=impulse(1.8,3);const wet=c.createGain();wet.gain.value=.35;
 out.connect(sfxBus);out.connect(cv);cv.connect(wet);wet.connect(sfxBus);
 const cut=(at,off,len,rate=1)=>{const s=c.createBufferSource();s.buffer=clip;s.playbackRate.value=rate*P;
  const g=c.createGain();g.gain.setValueAtTime(1,at);g.gain.setValueAtTime(1,at+len-.01);g.gain.linearRampToValueAtTime(0,at+len);
  s.connect(g);g.connect(out);s.start(at,off,len+.02);playing.push(s)};
 cut(t,0,B/2);cut(t+B*.5,0,B/2);cut(t+B,0,B/4);cut(t+B*1.25,0,B/4);
 cut(t+B*1.5,0,B/8);cut(t+B*1.625,0,B/8);cut(t+B*1.75,0,B/8,1.12);cut(t+B*1.875,0,B/8,1.25);
 cut(t+B*2,0,clip.duration);
 noise(t+B*2,.25,.3,3000,.7);
 return sleep(((t-c.currentTime)+B*2+clip.duration/P+.4)*1000);
}

// ================= 画面 =================
function bang(el,text){el.textContent='';for(const part of text.split(/([！？])/)){if(!part)continue;if(/[！？]/.test(part)){const b=document.createElement('span');b.className='bang';b.textContent=part;el.append(b)}else el.append(part)}}
function showLine(who,text){
 const f=$('fuda');f.hidden=false;f.classList.toggle('you',who==='you');f.classList.toggle('hint',who==='hint');
 $('speaker').innerHTML=who==='you'?'ツッ<br>コミ':who==='hint'?'例':who==='gocha'?'ゴチャ':who==='fluffy'?'フラッフィー':'ボケ';
 f.classList.toggle('fl',who==='fluffy');
 if(who==='hint'){$('text').textContent='好きに言うてええで　（例）'+text}else bang($('text'),text);
 f.classList.remove('in');void f.offsetWidth;f.classList.add('in');
}
const SHOUTS=['なんでやねん!','どないやねん!','アホか!','ちゃうやろ!','ええかげんにせえ!','もうええわ!'];
function cue(text,cls){const c=$('cue');if(!text){c.className='cue';c.textContent='';return}c.textContent=text;c.className='cue';void c.offsetWidth;c.className='cue show '+(cls||'')}
function stageMode(m){const s=$('stage');s.classList.remove('boke','tsukkomi','lit','dark');if(m)s.classList.add(m)}
function pop(el,text,cls){el.textContent=text;el.className=el.className.split(' ')[0];void el.offsetWidth;el.classList.add('show');if(cls)el.classList.add(cls)}
function retrigger(el,cls,ms){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);if(ms)setTimeout(()=>el.classList.remove(cls),ms)}
function slam(text){$('slam').textContent=text;retrigger($('slam'),'pop');retrigger($('stage'),'slamming',400)}
function confetti(n=60){
 const box=$('confetti'),cols=['#ff2e88','#19e6ff','#ffd23a','#a34bff','#3dff7a','#ffffff'];
 for(let i=0;i<n;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];
  p.style.animationDuration=(1.8+Math.random()*1.6)+'s';p.style.animationDelay=(Math.random()*.5)+'s';p.style.transform=`rotate(${Math.random()*180}deg)`;box.append(p)}
 setTimeout(()=>box.innerHTML='',4200);
}
const UKE=['スベった…','まあまあ','ウケた!','大ウケ!!'];
function showUke(level){
 pop($('uke'),UKE[level],'l'+level);
 if(level===3){stageMode('lit');confetti();airhorn()}
 else if(level===2){stageMode('lit')}
 else if(level===0){stageMode('dark');hue();scratch()}
 laugh(level);
}
function addScore(pts){total+=pts;const b=$('score');b.textContent=total;retrigger(b,'up')}
function setGocha(pose){const g=$('gochaImg');g.src=pose==='hit'?IMG.gochaHit:IMG.gocha;g.classList.toggle('hitpose',pose==='hit')}
function setFluffy(pose){const f=$('fluffyImg');f.src=pose==='hit'?IMG.fluffyHit:IMG.fluffy;f.classList.toggle('hitpose',pose==='hit')}
function setVibe(v){
 vibe=Math.max(0,Math.min(3,v));const el=$('vibe');el.dataset.v=vibe;el.querySelector('b').textContent=VIBE[vibe];retrigger(el,'bump');
 applyFilter();
}
const layer=()=>vibe>=3?3:vibe>=2?2:vibe;

// 巨大ハリセン（SVGをその場で組む）
(function buildHarisen(){
 const n=11,cx=34,cy=70,R=176;let tri='';
 for(let i=0;i<n;i++){
  const a0=-0.62+1.24*i/n,a1=-0.62+1.24*(i+1)/n;
  const p=a=>`${(cx+R*Math.cos(a)).toFixed(1)},${(cy+R*Math.sin(a)).toFixed(1)}`;
  tri+=`<polygon points="${cx},${cy} ${p(a0)} ${p(a1)}" fill="${i%2?'#f6f1e4':'#d8d0bd'}"/>`;
 }
 $('harisen').innerHTML=`<svg viewBox="0 0 220 140" aria-hidden="true"><g stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round">${tri}
  <rect x="0" y="58" width="46" height="24" rx="4" fill="#d8452b"/><rect x="10" y="58" width="6" height="24" fill="#fff"/><rect x="26" y="58" width="6" height="24" fill="#fff"/></g></svg>`;
})();
function swingHarisen(key){
 const h=$('harisen');h.className='harisen '+key;void h.offsetWidth;h.classList.add('swing');
 if(key==='perfect'){retrigger($('flash'),'on',300)}
 navigator.vibrate?.(key==='perfect'?[60,30,90]:40);
}
// 衝撃波でゴチャゴチャが吹っ飛ぶ＋ネオン明滅
function shockwave(){
 retrigger($('shock'),'go',700);retrigger($('gochaImg'),'blown',1400);retrigger($('stage'),'flicker',900);
}
// プリクラフラッシュ: PERFECTで2人のプリクラが画面の隅に貼られる
const PURI_WORDS=['ツッコミ最強','横丁の夜','ドンピシャ','名コンビ','今夜の一発','路上漫才','解散せず','また来るで'];
function purikura(){
 shutterSnd();retrigger($('flash'),'puri',500);retrigger($('stage'),'puriglow',900);
 const d=new Date(),date=`'04.${d.getMonth()+1}.${d.getDate()}`;
 const word=PURI_WORDS[puris.length%PURI_WORDS.length];
 puris.push({word,date});
 const el=document.createElement('div');el.className='puri';
 el.style.setProperty('--r',(Math.random()*16-8)+'deg');
 el.innerHTML=`<div class="shot"><img src="${IMG.gochaHit}" alt=""><img src="${IMG.fluffyHit}" alt=""></div><p>${word}<small>${date}</small></p>`;
 const wall=$('puriWall');wall.append(el);
 while(wall.children.length>6)wall.firstElementChild.remove();
}
function puriBook(){
 if(!puris.length)return '<p class="puri-empty">プリクラ帳：まだ0枚（ドンピシャで撮れる）</p>';
 return `<div class="puribook"><p>プリクラ帳 ${puris.length}枚</p><div>${puris.map(p=>`<div class="puri" style="--r:${(Math.random()*10-5).toFixed(1)}deg"><div class="shot"><img src="${IMG.gochaHit}" alt=""><img src="${IMG.fluffyHit}" alt=""></div><p>${p.word}<small>${p.date}</small></p></div>`).join('')}</div></div>`;
}

// タイミング判定
const JUDGE=[
 {max:.09,name:'ドンピシャ!!',key:'perfect',pts:40},
 {max:.17,name:'ええ感じ!',key:'great',pts:28},
 {max:.30,name:'ちょいズレ',key:'good',pts:15},
];
function judgeOf(diff,tap){
 const a=Math.abs(diff)*(tap?1.25:1);
 for(const j of JUDGE)if(a<=j.max)return j;
 return diff<0?{name:'フライング!',key:'bad',pts:5}:{name:'モタった…',key:'bad',pts:5};
}

// ================= AI審査モード（Claudeのページで開いたとき） =================
// 声→文字は dictation、おもしろさの採点とゴチャの言い返しは sample、言い返しの声は tts。正解のセリフはない。
const LOCAL=!/claude/.test(location.hostname); // claude.aiのページ版だけmp3なし
if(!LOCAL)trackIx=TRACKS.findIndex(t=>t.synth); // ページ版は内蔵シンセ曲
const AI={dict:null,sample:null,tts:null};let aiL=null,aiBest=null;
function aiUi(){
 if(!AI.sample)return;
 $('startMic').innerHTML='▶ PLAY<small>声でツッコむ（AIが審査）</small>';
 $('startTap').textContent='文字で打ってツッコむ';
 document.querySelector('.note').textContent='ツッコミの声は文字にしてClaudeが採点します（録音は残しません）。音が出ます。ネタ：FILE 26「国策プロパガンダ漫才」（創作・風刺）';
}
// AI審査は使う人の利用枠を食うので切ってある（2026-12-11 沼田さん）。戻すなら true に
const USE_AI=false;
if(USE_AI&&window.claude&&typeof window.claude.use==='function'){
 window.claude.use('dictation').then(d=>{if(!d)return;AI.dict=d;
  d.onPartial(e=>aiL?.partial(e.text||''));d.onFinal(e=>aiL?.final(e.text||''));d.onState(e=>aiL?.state(e));aiUi()}).catch(()=>{});
 window.claude.use('sample').then(x=>{if(x){AI.sample=x;aiUi()}}).catch(()=>{});
 window.claude.use('tts').then(t=>{if(t)AI.tts=t}).catch(()=>{});
}
// 🎤を押して話す（考える時間は自由）。マイクが使えないときは文字で打つ
function listenAI(typing){
 return new Promise(resolve=>{
  const box=$('micBox'),p=$('micPrompt');box.hidden=false;$('meter').parentElement.hidden=true;box.classList.add('ai');
  let fin='',part='',listening=false,done=false,idle=null;
  const show=()=>{const t=(fin+part).trim();if(t)showLine('you',t)};
  const finish=async val=>{if(done)return;done=true;clearTimeout(idle);aiL=null;
   if(listening){try{await AI.dict.stop()}catch{}}
   box.hidden=true;box.classList.remove('ai');$('meter').parentElement.hidden=false;p.textContent='今や!! ツッコめ!!';resolve(val)};
  const typeMode=()=>{
   p.innerHTML='<input id="aiText" maxlength="80" placeholder="ツッコミを打って Enter" autocomplete="off"><button class="play" id="aiSend">ツッコむ!!</button> <button class="playsub" id="pass">パス</button>';
   const inp=$('aiText');inp.focus();
   const send=()=>{const v=inp.value.trim();if(v)finish(v)};
   $('aiSend').onclick=send;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send()}};$('pass').onclick=()=>finish(null);
  };
  if(typing||!AI.dict){typeMode();return}
  p.innerHTML='<button class="play" id="talk">🎤 押して話す</button> <button class="playsub" id="pass">パス</button> <button class="playsub" id="toType">文字で打つ</button>';
  $('pass').onclick=()=>finish(null);$('toType').onclick=()=>{if(!listening)typeMode()};
  const talk=$('talk');
  aiL={partial:t=>{part=t;show();if(fin||part)bump()},final:t=>{fin+=t;part='';show();bump()},
   state:e=>{if(e.state==='idle'&&listening&&!done){listening=false;finish((fin+part).trim()||null)}}};
  const bump=()=>{clearTimeout(idle);idle=setTimeout(()=>finish((fin+part).trim()||null),2400)};
  talk.onclick=()=>{
   if(listening){finish((fin+part).trim()||null);return}
   const pr=AI.dict.start();listening=true;talk.innerHTML='■ 言い終わった';talk.classList.add('rec');cue('🎤 しゃべって!','listen');
   pr.catch(e=>{listening=false;talk.classList.remove('rec');if(e&&e.code==='not_granted'){AI.dict=null;typeMode()}else talk.innerHTML='🎤 もう一回押す'});
  };
 });
}
function cleanAI(v,said){
 const n=Math.round(Number(v&&v.score));
 const t=(x,m)=>String(x||'').replace(/\s+/g,' ').slice(0,m);
 if(!Number.isFinite(n))return null;
 return {score:Math.max(0,Math.min(100,n)),label:t(v.label,10)||'判定',comment:t(v.comment,80),reply:t(v.reply,50)};
}
async function aiJudge(r,said){
 const prompt=`あなたは大阪の深夜の路上漫才ゲームの審査員です。ボケ担当「ゴチャゴチャ」のボケに、プレイヤーが自分の言葉でツッコみました（声を文字にしたので聞き間違いの誤字があり得ます。音が近い言葉は好意的に読んでください）。
ボケ：「${r.boke}」
ツッコミ：「${said}」
採点の考え方：決まった正解のセリフはありません。ボケのどこを拾ったか、意外さ、言葉のキレ、短く言い切れているか、笑えるかで判断してください。「なんでやねん」だけのようなありきたりは40〜55点。ボケと関係ない・意味が通らないものは低め。人を傷つける差別や悪口だけのものは10点以下。
次のJSONだけを返してください：{"score":0〜100の整数,"label":"判定のひとこと（8文字以内。例：大ウケ!!／ウケた!／ややウケ／スベった…）","comment":"審査員の関西弁のコメント（45字以内。何が良かったか、何が足りんかったか。お手本のセリフは書かない）","reply":"ゴチャゴチャの言い返し（関西弁、懲りずにボケ続ける感じ、25字以内）"}`;
 try{const v=cleanAI(await AI.sample.json(prompt,{modelTier:'quick'}),said);if(v)return v}catch(e){}
 // つながらないとき：長さと勢いでざっくり
 const len=said.length,bang=/[!！]/.test(said)?8:0;
 return {score:Math.min(70,30+Math.min(len,24)+bang),label:'仮の判定',comment:'AIにつながらんかったから、今回は勢いだけで見といたで。',reply:'審査員おらんのかい！'};
}
async function aiRound(r,g,last,undoEv){
 freeze(true);stageMode('tsukkomi');$('fluffyImg').classList.add('ready');
 cue('考えてええで。言えたら🎤を押して','ready');
 const said=await listenAI(mode==='type');
 cue('');$('fluffyImg').classList.remove('ready');freeze(false);bgmLevel(Math.max(layer(),2),.5,.02);
 let v;
 if(said){
  harisenSnd('great');swingHarisen('great');setFluffy('hit');setGocha('hit');retrigger(g,'knock',600);Boom.press();
  showLine('you',said);cue('🤖 AIが審査中…','judge');
  v=await aiJudge(r,said);cue('');
 }else{v={score:0,label:'スルー…',comment:'ツッコまへんかったら漫才にならへんで。',reply:'え、無視？ 寂しいわ〜'};showLine('you','（スルー）')}
 const uke=v.score>=80?3:v.score>=60?2:v.score>=40?1:0;
 pop($('judge'),v.label,uke>=3?'perfect':uke===2?'great':uke===1?'good':'bad');
 if(said)await Boom.hit(uke>=3?'perfect':uke===2?'great':'good',uke>=1?'honke':'suberi',last);else await Boom.miss();
 if(uke===3){shockwave();purikura()}
 combo=uke>=2?combo+1:0;maxCombo=Math.max(maxCombo,combo);
 const comboPts=combo>=2?Math.min(20,(combo-1)*5):0;
 const reversal=comeback&&uke>=2;let pts=v.score+comboPts;if(reversal)pts*=2;comeback=uke===0;
 maxTotal+=110;
 if(said&&(!aiBest||v.score>aiBest.score))aiBest={text:said,score:v.score};
 if(combo>=2)pop($('combo'),`${combo} COMBO!!`);
 setVibe(vibe+(uke>=2?1:uke===1?0:-1));showUke(uke);addScore(pts);bgmLevel(layer(),uke===0?.3:.55);
 if(uke===0){setBpm(bgm.bpm+8);setSiren(siren+1)}else{if(uke===3)setSiren(siren-1);if(uke>=2)setBpm(bgm.base)}
 // ゴチャの言い返し
 await sleep(700);setGocha('idle');setFluffy('idle');g.classList.add('talk');showLine('boke',v.reply);
 if(AI.tts){try{await AI.tts.speak(v.reply,{voice:'rounded',rate:1.1})}catch{await say('gocha',v.reply)}}else await say('gocha',v.reply);
 g.classList.remove('talk');
 if(siren>=4){inRound=false;undoEv?.();return 'gameover'}
 const res=$('result');res.hidden=false;
 res.innerHTML=`<div class="aicard"><p class="sc"><b></b><small>点</small></p><p class="lb"></p><p class="cm"></p><p class="you"></p></div>
  <div class="points">${comboPts?`<span>コンボ<b>${combo}連</b>+${comboPts}pt</span>`:''}${reversal?'<span>逆転<b>×2</b></span>':''}<span class="sum">この一発<b>${pts}pt</b></span></div>
  ${siren>=2?`<p class="warn">${siren>=3?'サイレンがすぐそこ…次スベったら解散命令':'遠くでサイレン…スベり続けるとまずい'}</p>`:''}
  <div class="row"><button class="next" id="next">${last?'結果発表〜!!':'次いこ'}</button></div>`;
 res.querySelector('.sc b').textContent=v.score;res.querySelector('.lb').textContent=v.label;res.querySelector('.cm').textContent='審査員「'+v.comment+'」';
 res.querySelector('.you').textContent=said?'アンタ「'+said+'」':'';
 inRound=false;
 await new Promise(r=>$('next').onclick=r);
 undoEv?.();await Boom.burst();
 res.innerHTML='';stageMode(null);$('uke').className='uke';$('combo').className='combo';$('judge').className='judge';
}

// 譜面レーンと輪のカウント
function countIn(b0){
 const lane=$('lane'),ring=$('ring'),cnt=$('count');
 lane.hidden=false;ring.hidden=false;
 lane.style.setProperty('--dur',(spb()*6)+'s');ring.style.setProperty('--dur',(spb()*6)+'s');
 lane.classList.remove('run');ring.classList.remove('go');
 [...lane.querySelectorAll('.slot')].forEach(el=>el.classList.remove('on'));
 until(ctxToPerf(beatAt(b0))).then(()=>{void lane.offsetWidth;lane.classList.add('run');ring.classList.add('go')});
 ['3','2','1','今!!'].forEach((m,i)=>{
  const t=beatAt(b0+i*2);
  if(i<3){tone(t,i===2?1600:1200,.05,.16,'square');tone(t,60,.12,.5)} // 時計の音＋心臓
  until(ctxToPerf(t)).then(()=>{cnt.textContent=m;retrigger(cnt,'tick');lane.querySelectorAll('.slot')[i]?.classList.add('on')});
 });
 return ctxToPerf(beatAt(b0+6));
}

// マイクなし用ボタン（スペースキーでも）
// ボケのあと、ツッコミを考える時間。自分で「準備OK」を押すまで待つ（時間切れなし）
function thinkGate(r){
 return new Promise(resolve=>{
  const t=$('think');$('thinkBoke').textContent=r.boke;$('thinkCtx').textContent=r.at>=2?'フラッフィー「'+SCRIPT[r.at-2]+'」':'';$('thinkPoint').textContent=r.point||'どこがヘンか探してみ';
  $('thinkMode').textContent=mode==='mic'?'言うこと決まったら押して。3・2・1の「今!!」で声に出してツッコむ':'決まったら押して。3・2・1の「今!!」でツッコむボタン';
  t.hidden=false;cue('');$('fuda').hidden=true;window.Rec?.pause(); // 考えてる時間は録画に入れない
  let done=false;
  const fin=()=>{if(done)return;done=true;window.Rec?.resume();document.removeEventListener('keydown',key);t.hidden=true;$('fuda').hidden=false;resolve()};
  const key=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();fin()}};
  document.addEventListener('keydown',key);$('thinkGo').onclick=fin;
  $('thinkAgain').onclick=()=>{speak('gocha',`gocha_${r.id}.wav`,r.boke)};
 });
}
function tsukkomiButton(deadline){
 return new Promise(resolve=>{
  const box=$('micBox');box.hidden=false;$('micPrompt').innerHTML='<button class="next" id="hit">ツッコむ!!</button>';
  $('meter').parentElement.hidden=true;
  let done=false;
  const finish=at=>{if(done)return;done=true;document.removeEventListener('keydown',key);clearTimeout(tm);box.hidden=true;$('meter').parentElement.hidden=false;$('micPrompt').textContent='今や!! ツッコめ!!';resolve(at)};
  const key=e=>{if(e.code==='Space'){e.preventDefault();finish(performance.now())}};
  document.addEventListener('keydown',key);$('hit').onpointerdown=()=>finish(performance.now());
  const tm=setTimeout(()=>finish(null),Math.max(0,deadline-performance.now()));
 });
}

// ゴミ箱キック: 転がってきたゴミ箱を拍で叩き返すとボーナス
function maybeKick(k0,token){
 if(Math.random()>.6)return;
 const kickT=beatAt(k0+4),arrive=beatAt(k0+6);
 until(ctxToPerf(kickT)).then(()=>{
  if(token!==roundToken)return;
  const bin=$('bin');boing();retrigger($('gochaImg'),'kick',500);
  bin.hidden=false;bin.style.setProperty('--dur',(spb()*2)+'s');bin.className='bin fly';
  const arrivePerf=ctxToPerf(arrive);let hit=false;
  bin.onpointerdown=e=>{e.preventDefault();if(hit)return;hit=true;
   const d=(performance.now()-arrivePerf)/1000;
   if(Math.abs(d)<=.22){clang();bin.className='bin back';bonusPts+=10;pop($('judge'),'打ち返し!! +10','great');addScore(10)}
   else{pop($('judge'),'スカッ','bad')}};
  until(arrivePerf).then(()=>{tone(audioCtx.currentTime,1000,.05,.08,'square');bin.classList.add('mark')});
  until(arrivePerf+350).then(()=>{if(!hit)bin.className='bin roll';setTimeout(()=>{bin.hidden=true;bin.className='bin'},900)});
 });
}

// ================= 1問 =================
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

async function playRound(r){
 if(bgm.track!==TRACKS[trackIx]){await bgmStart();await sleep(600)}
 Boom.setRound(index);const undoEv=await Boom.between(index);
 inRound=true;
 const last=index+1>=rounds.length;
 $('round').textContent=last?'ラスト':`${index+1} / ${rounds.length}`;
 $('result').hidden=true;$('fxstamp').hidden=true;
 setGocha('idle');setFluffy('idle');
 setGocha('idle');setFluffy('idle');
 const token=++roundToken;
 const clipLabel=last?'ラスト':`${index+1}問目`;
 // ここまでの漫才を通しで（ゴチャもフラッフィーも喋る）。タップで1行とばせる
 if(pos<r.at-1){stageMode(null);cue('👂 漫才を聞いてな（タップでとばせる）','listen');bgmLevel(1,.16);
  for(;pos<r.at-1;pos++){if(pos===r.at-2)window.Rec?.clipStart(clipLabel);await sayLine(pos,token);if(token!==roundToken)return}}
 window.Rec?.clipStart(clipLabel); // 直前のセリフがない時はボケから
 stageMode('boke');showLine('boke',r.boke);cue('👂 ボケを聞いて…','listen');bgmLevel(Math.min(layer(),1),.26);
 const g=$('gochaImg');g.classList.add('talk','rampage');g.classList.toggle('wild',bgm.bpm>bgm.base+.5);

 // 選択肢はなし。何を言うかは自由、上手い下手は「声の大きさ」と「ノリ（拍）」と「キレ」で決まる
 const box=$('choices');box.innerHTML='';box.hidden=true;
 const picked='honke';
 const c=ctx();
 // ボケは小節の頭から
 const k0=c?Math.ceil(nextBeatAfter(c.currentTime+.05)/4)*4:0;
 if(c)await until(ctxToPerf(beatAt(k0)));
 maybeKick(k0,token);
 await speak('gocha',`gocha_${r.id}.wav`,r.boke);
 if(token!==roundToken)return;
 g.classList.remove('talk','rampage','wild');
 if(mode==='ai'||mode==='type')return aiRound(r,g,last,undoEv);
 await thinkGate(r);if(token!==roundToken)return;
 cue('次、アンタがツッコむ番!','ready');

 // 「間」: 世界が止まる。ツッコミが入ると動き出す
 freeze(true);
 let floor=-60;
 if(mode==='mic')floor=await noiseFloor(140);
 const b0=nextBeatAfter(c.currentTime+.2);
 const targetPerf=countIn(b0);
 stageMode('tsukkomi');$('fluffyImg').classList.add('ready');

 let hitAt=null,peak=null,clip=null,j=null,attack=null,dur=0;
 const onHit=at=>{
  hitAt=at;cue('');freeze(false);bgmLevel(Math.max(layer(),2),.5,.02);
  j=judgeOf((hitAt-targetPerf)/1000,mode!=='mic');
  const onBeat=j.key==='perfect'||j.key==='great';
  harisenSnd(j.key);swingHarisen(onBeat?j.key:'weak');
  setFluffy('hit');setGocha('hit');retrigger(g,'knock',600);
  pop($('judge'),j.name,j.key);
  Boom.press();
  if(mode==='mic'){
   $('fuda').hidden=true;
   // 声が出た0.38秒後、その時点の声の大きさで派手さを決める（小さい声はシーン…）
   setTimeout(()=>{const loud=live.peak>-30;Boom.hit(loud?j.key:'good',loud?'honke':'suberi',last);if(loud&&j.key==='perfect'&&live.peak>-20){shockwave();purikura()}},380);
  }else{
   const gi=Math.floor(Math.random()*SHOUTS.length);slam(SHOUTS[gi]);setTimeout(()=>Boom.hit(j.key,picked,last),380);
   const P=Math.min(combo+1,10);speak('fluffy',`fluffy_shout${gi+1}.wav`,SHOUTS[gi],Math.min(2,1.08+P*.09),1+P*.04);
   if(j.key==='perfect'){shockwave();purikura()}
  }
 };
 if(mode==='mic'){
  $('micBox').hidden=false;
  const heard=await listenAt(floor,targetPerf,targetPerf-spb()*1000*.8,onHit);
  $('micBox').hidden=true;
  peak=heard.onset===null?null:heard.peak;clip=heard.clip;attack=heard.attack;dur=heard.dur;
 }else{
  const at=await tsukkomiButton(targetPerf+900);
  if(at!==null)onHit(at);
 }
 if(bgm.frozen){freeze(false);bgmLevel(layer(),.4,.05)}
 cue('');$('ring').hidden=true;$('lane').hidden=true;$('fluffyImg').classList.remove('ready');
 box.hidden=true;

 if(hitAt===null){j={name:'スルー…',key:'miss',pts:0};pop($('judge'),'スルー…','miss');Boom.miss()}
 // 採点：声の大きさ35＋ノリ（拍）40＋キレ25＝100（マイクなしはノリだけ×2.25＝90）
 const clamp01=v=>Math.max(0,Math.min(1,v));
 const mic=mode==='mic'&&peak!==null;
 const loudPts=mic?Math.round(35*clamp01((peak+40)/28)):0;
 const kirePts=mic?Math.round(25*clamp01(1-(attack-50)/350)*(dur<180?.4:1)):0;
 const noriPts=mode==='mic'?j.pts:Math.round(j.pts*2.25);
 const base=noriPts+loudPts+kirePts;
 let uke=base>=75?3:base>=55?2:base>=35?1:0;
 if(hitAt===null)uke=0;
 combo=uke>=2?combo+1:0;maxCombo=Math.max(maxCombo,combo);
 const comboPts=combo>=2?Math.min(20,(combo-1)*5):0;
 // 滑り地獄からの逆転は2倍
 const reversal=comeback&&uke>=2;
 let pts=base+comboPts;if(reversal)pts*=2;
 comeback=uke===0;
 maxTotal+=110;
 if(combo>=2)pop($('combo'),`${combo} COMBO!!`);
 if(reversal)setTimeout(()=>pop($('combo'),'逆転!! ×2'),900);

 await sleep(clip?300:700);
 setVibe(vibe+(uke>=2?1:uke===1?0:-1));
 showUke(uke);addScore(pts);bgmLevel(layer(),uke===0?.3:.55);
 // 滑ると調子に乗って暴れ、テンポが上がり、サイレンが近づく
 if(uke===0){setBpm(bgm.bpm+8);setSiren(siren+1);g.classList.add('talk','rampage','wild')}
 else{if(uke===3)setSiren(siren-1);if(uke>=2)setBpm(bgm.base)}
 let fxKey=null;
 if(clip&&picked){
  fxKey=fxFor(uke);
  if(!best||pts>best.pts)best={clip,pts,line:'今夜イチのツッコミ!!'};
  await sleep(500);await playClip(clip,fxKey);
 }else await sleep(1300);
 g.classList.remove('talk','rampage','wild');

 if(siren>=4){inRound=false;undoEv?.();return 'gameover'}

 const res=$('result');res.hidden=false;
 res.innerHTML=`<div class="points">
  ${mode==='mic'?`<span>声の大きさ<b>${peak===null?'―':loudPts>=30?'ドデカ!!':loudPts>=20?'デカい':loudPts>=10?'ふつう':'ちっさ…'}</b>${loudPts}pt</span>`:''}
  <span>ノリ<b>${j.name}</b>${noriPts}pt</span>
  ${mode==='mic'?`<span>キレ<b>${peak===null?'―':kirePts>=20?'スパッ!':kirePts>=10?'まあまあ':'もっさり'}</b>${kirePts}pt</span>`:''}
  ${comboPts?`<span>コンボ<b>${combo}連</b>+${comboPts}pt</span>`:''}
  ${reversal?`<span>逆転<b>×2</b></span>`:''}
  <span class="sum">この一発<b>${pts}pt</b></span></div>
  ${siren>=2?`<p class="warn">${siren>=3?'サイレンがすぐそこ…次スベったら解散命令':'遠くでサイレン…スベり続けるとまずい'}</p>`:''}
  <div class="row">${clip&&picked?'<button class="ghost small" id="again1">声チェンジ♪</button>':''}
  <button class="next" id="next">${last?'結果発表〜!!':'次いこ↑'}</button></div>`;
 if(clip&&picked){let k=FX_ORDER.indexOf(fxKey);$('again1').onclick=()=>{k=(k+1)%FX_ORDER.length;playClip(clip,FX_ORDER[k])}}
 inRound=false;
 const endClip=()=>window.Rec?.clipEnd({pts,name:j.name});const clipT=setTimeout(endClip,2200);
 await new Promise(r=>$('next').onclick=r);
 clearTimeout(clipT);endClip();
 undoEv?.();await Boom.burst();
 stopPlaying();
 pos=r.at+1;
 if(r.tail){res.hidden=true;setFluffy('idle');setGocha('idle');showLine('fluffy',r.tail);$('fluffyImg').classList.add('talk');await speak('fluffy',`tail_${r.id}.mp3`,r.tail);$('fluffyImg').classList.remove('talk')}
 res.innerHTML='';stageMode(null);$('uke').className='uke';$('combo').className='combo';$('judge').className='judge';
}

function rank(p){
 return p>=.85?'横丁の名人':p>=.7?'横丁の顔':p>=.5?'期待の新顔':p>=.3?'見習いツッコミ':'ゴミ箱から出直し';
}

async function run(){
 voiceReady.then(()=>{for(const r of [...ROUNDS,FINAL])voiceFile(`gocha_${r.id}.wav`)});
 index=0;pos=0;total=0;maxTotal=0;combo=0;maxCombo=0;best=null;aiBest=null;comeback=false;puris=[];bonusPts=0;$('puriWall').innerHTML='';
 $('score').textContent='0';
 rounds=[...ROUNDS,FINAL]  // ネタは頭から通しで（2026-12-11）;
 $('start').hidden=true;$('intro').hidden=true;$('result').hidden=true;$('recDone').hidden=true;
 if(window.Rec&&Rec.want&&!Rec.on){ctx();Rec.start()}
 await Boom.intro();
 if(!guideSeen){guideSeen=true;const gd=$('guide');gd.hidden=false;await new Promise(r=>$('guideOk').onclick=r);gd.hidden=true}
 await bgmStart();setBpm(bgm.base);setVibe(2);setSiren(0);bgmLevel(layer(),.5,.05);
 pop($('judge'),'ナイス!','great');
 await until(ctxToPerf(beatAt(Math.ceil(nextBeatAfter(audioCtx.currentTime)/4)*4+4)));
 let over=false;
 for(;index<rounds.length;index++){if(await playRound(rounds[index])==='gameover'){over=true;break}}

 $('fuda').hidden=true;$('choices').hidden=true;
 $('curtain').classList.add('close');scratch();bgmLevel(1,.2);
 await sleep(1500);
 const p=Math.min(1,total/Math.max(1,maxTotal));
 const res=$('result');res.hidden=false;
 if(over){
  $('round').textContent='解散';
  pop($('uke'),'解散命令！！','l0');setSiren(4);
  showLine('boke','うわ、警察や!! 逃げろ〜！');
  res.innerHTML=`<div class="banzuke over"><p class="rank">解散命令</p><p class="total">${total}<small>pt</small></p>
   <p class="say">スベり続けて、おまわりさんが来ちゃった…（${index+1}問目で終了）</p></div>${puriBook()}
   <div class="row"><button class="next" id="again">もう一回やる↑</button></div>`;
  $('curtain').classList.remove('close');
  setTimeout(()=>setSiren(0),4000);
 }else{
  $('round').textContent='おつかれ';
  showLine('boke','おつかれ〜！ また横丁で会おな');
  $('curtain').classList.remove('close');bgmLevel(Math.max(layer(),2),.5);setSiren(0);
  if(p>=.7){confetti(90);airhorn()}
  res.innerHTML=`<div class="banzuke"><p class="rank chrome"></p><p class="total">${total}<small>pt / ${maxTotal}</small></p>
   <p class="say">${maxCombo>=2?`最大 ${maxCombo} コンボ `:''}${mode==='ai'||mode==='type'?'今夜のベストツッコミ':mode==='mic'?'アンタの声、横丁に響いてたで':'マイクで遊ぶと、声がDJリミックスされるで'}</p><p class="bestai"></p></div>
   ${puriBook()}
   <div class="row">${best?'<button class="ghost small" id="bestBtn">ベストツッコミをリミックスで聞く</button>':''}<button class="next" id="again">もう一回やる↑</button></div>`;
  res.querySelector('.rank').textContent=rank(p);
  if(aiBest)res.querySelector('.bestai').textContent=`「${aiBest.text}」 ${aiBest.score}点`;
  if(best)$('bestBtn').onclick=()=>{slam(best.line);airhorn();playClip(best.clip,'remix')};
 }
 setBpm(bgm.base);
 $('again').onclick=()=>{stopPlaying();run()};
 if(window.Rec&&Rec.on){await sleep(3000);await Rec.stop();Rec.showDone()}
}

// マイクの状態を見える化：ヘッダーの🎤札とスタート看板の一行
function micState(st){
 const tag=$('micTag'),line=$('micStat');
 const T={unknown:['🎤 未確認','off','🎤 マイク：PLAYを押すと確認するで'],on:['🎤 ON','on','🎤 マイク：使える（声でツッコむ）'],
  off:['🎤 OFF','off','🎤 マイク：使わへん（ボタンでツッコむ）'],none:['🎤 使えへん','off','🎤 このアドレスではマイクは使えへん → ボタンで遊ぶ']}[st];
 tag.textContent=T[0];tag.className='mictag '+T[1];line.textContent=T[2];line.className='micstat '+T[1];
}
// PLAYのあと、マイクのテスト画面：声を出してメーターが動くのを確かめてから始める
async function micCheck(){
 const box=$('micCheck'),msg=$('mcMsg'),bar=$('mcBar'),go=$('mcGo'),skip=$('mcSkip');
 box.hidden=false;go.hidden=true;skip.hidden=true;$('mcRetry').hidden=true;bar.style.width='0%';
 msg.textContent='マイクの許可を出してな（ブラウザの確認が出たら「許可」）';
 let run=true,done=null;
 const result=new Promise(res=>done=m=>{run=false;box.hidden=true;box.classList.remove('ok');res(m)});
 // 許可待ちの間でも「ボタンで遊ぶ」は押せる
 $('mcTap').onclick=()=>{micState('off');done('tap')};$('mcRetry').onclick=()=>done('retry');
 go.onclick=()=>done('mic');skip.onclick=()=>done('mic');
 try{if(!analyser)await openMic()}
 catch(e){msg.innerHTML='❌ マイクが使えへんかった。<br>アドレス欄の🎤や設定で「許可」にしてから、もう一回PLAY。今はボタンで遊べるで';micState('off');$('mcRetry').hidden=false;return result}
 if(!run)return result;
 micState('on');msg.textContent='🎤 「あー」って声出してみて';skip.hidden=false;
 const floor=await noiseFloor(200);let heard=false;
 const loop=()=>{if(!run)return;const v=level();bar.style.width=Math.max(0,Math.min(100,(v+60)*1.8))+'%';
  if(!heard&&v>floor+14&&v>-42){heard=true;msg.textContent='✅ 聞こえた！ これで声でツッコめる';go.hidden=false;skip.hidden=true;box.classList.add('ok')}
  requestAnimationFrame(loop)};loop();
 return result;
}
$('startMic').onclick=async()=>{
 ctx();
 if(AI.sample){mode='ai';run();return}
 const m=await micCheck();
 if(m==='retry')return;
 mode=m;run();
};
// マイクが使えない画面（スマホでhttpのアドレス等）はボタンで遊ぶ表示に
const NO_MIC=!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
if(NO_MIC)micState('none');else micState('unknown');
if(NO_MIC){$('startMic').innerHTML='▶ PLAY<small>ボタンでツッコむ</small>';$('startTap').hidden=true;$('startMic').onclick=()=>{ctx();mode='tap';run()}}
// ボタンで遊ぶときは遊び方カードの文言もボタン用に
function guideForTap(){const g=$('guide');g.querySelector('.gt').textContent='遊び方（ボタンでOK）';
 const st=g.querySelectorAll('.steps>div p');st[2].innerHTML='「今!!」で<br><em>ツッコむボタン</em>';
 g.querySelector('.gs').innerHTML='ボタンを押すとフラッフィーが叫ぶ。<br>点数は <em>ノリ（拍ぴったり）</em> で決まる。マイクを使えば自分の声でもツッコめる'}
if(NO_MIC)guideForTap();
$('startTap').onclick=()=>{ctx();guideForTap();micState('off');mode=AI.sample?'type':'tap';run()};
$('bgmBtn').onclick=()=>{bgm.on=!bgm.on;$('bgmBtn').setAttribute('aria-pressed',bgm.on);$('bgmBtn').textContent=bgm.on?'BGM ♪':'BGM ×';applyVol(.1)};
$('trackBtn').onclick=()=>{trackIx=(trackIx+1)%TRACKS.length;showTrack();if(!inRound&&bgm.playing)bgmStart()};
showTrack();
window.speechSynthesis?.getVoices();

// boom.js（演出）から使う音と画像
Object.assign(window,{recTap:()=>({c:audioCtx,master}),ctx,tone,noise,airhorn,scratch,laugh,confetti,purikura,IMG});
Object.defineProperty(window,'sfxBus',{get:()=>sfxBus,configurable:true});

// 漫才が流れている間は、舞台をタップすると1行とばす
$('stage').addEventListener('pointerdown',e=>{if(skipLine&&!e.target.closest('button,.bin'))skipNow()});
