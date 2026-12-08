/* Stockfish.js v19.0.1, separate GPL-3.0 UCI worker. */
const LEVELS=Object.freeze([
  {skill:0,ms:150},{skill:4,ms:250},{skill:9,ms:450},{skill:15,ms:750},{skill:20,ms:1200}
]);
function requestStockfish(moves,level,success,failure){
  const setting=LEVELS[level-1]||LEVELS[1];let worker=null,timeout=null,closed=false,phase='uci';
  function cancel(){if(closed)return;closed=true;clearTimeout(timeout);if(worker)worker.terminate();}
  function fail(reason){if(closed)return;cancel();failure(reason);}
  function send(command){if(!closed)worker.postMessage(command);}
  try{
    worker=new Worker(new URL('engine/stockfish-19-lite-single.js',document.baseURI));
    timeout=setTimeout(()=>fail('timeout'),20000);
    worker.onerror=()=>fail('worker error');
    worker.onmessageerror=()=>fail('worker message error');
    worker.onmessage=event=>{
      if(closed)return;
      for(const row of String(event.data).split(/\r?\n/)){
        const line=row.trim();
        if(phase==='uci'&&line==='uciok'){
          phase='ready';send('setoption name Skill Level value '+setting.skill);send('setoption name Hash value 16');send('isready');
        }else if(phase==='ready'&&line==='readyok'){
          phase='search';send('position startpos'+(moves.length?' moves '+moves.join(' '):''));send('go movetime '+setting.ms);
        }else if(phase==='search'&&line.startsWith('bestmove ')){
          const move=line.split(/\s+/)[1];cancel();
          if(/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move))success(move);else failure('invalid bestmove');
          break;
        }
      }
    };
    send('uci');
  }catch(e){cancel();queueMicrotask(()=>failure(String(e)));}
  return cancel;
}
