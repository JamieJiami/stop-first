import React,{useEffect,useRef,useState} from 'react'
import {Icon} from './Icon'
import {useWords} from './Extras'

type Point={x:number;y:number}
type Edit=Point & {width:number;height:number;tool:'crop'|'black'}
type Props={image:string;setImage:(url:string)=>void;analyze:()=>void}
const limit=8*1024*1024

// Only the flattened pixels are encoded. Never fall back to the original file.
async function render(source:ImageBitmap,edits:Edit[]){
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,4096/Math.max(source.width,source.height),Math.sqrt(8000000/(source.width*source.height)))
  canvas.width=Math.max(1,Math.round(source.width*scale))
  canvas.height=Math.max(1,Math.round(source.height*scale))
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(source,0,0,canvas.width,canvas.height)
  for(const op of edits){
    const {x,y,width,height}=op
    if(op.tool==='black'){
      ctx.fillStyle='#000'
      ctx.fillRect(x,y,width,height)
    }else{
      const pixels=ctx.getImageData(x,y,width,height)
      canvas.width=width
      canvas.height=height
      ctx.putImageData(pixels,0,0)
    }
  }
  const encode=(type:string)=>new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(),type,.92))
  let output=await encode('image/png')
  if(output.size>limit)output=await encode('image/jpeg')
  if(output.size>limit)throw Error('size')
  return output
}

export default function ImageInput({image,setImage,analyze}:Props){
  const {l,t}=useWords()
  const source=useRef<ImageBitmap|null>(null)
  const version=useRef(0)
  const drag=useRef<(Point & {id:number})|null>(null)
  const [box,show]=useState<Edit>()
  const [tool,choose]=useState<Edit['tool']>()
  const [edits,save]=useState<Edit[]>([])
  const [busy,wait]=useState(false)
  const [error,warn]=useState(false)
  useEffect(()=>()=>{version.current++;source.current?.close()},[])

  function clear(){
    version.current++
    source.current?.close()
    source.current=null
    drag.current=null
    show(undefined);choose(undefined);save([]);setImage('');warn(false);wait(false)
  }
  async function update(next:Edit[],file?:File){
    const id=++version.current
    wait(true);warn(false)
    try{
      if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>limit))throw Error('file')
      if(!source.current){
        const bitmap=await createImageBitmap(file??await (await fetch(image)).blob())
        if(id!==version.current){bitmap.close();return}
        source.current=bitmap
      }
      const blob=await render(source.current,next)
      if(id!==version.current)return
      setImage(URL.createObjectURL(blob));save(next)
      if(tool==='crop')choose(undefined)
    }catch{if(id===version.current)warn(true)}
    finally{if(id===version.current)wait(false)}
  }
  function point(e:React.PointerEvent<HTMLImageElement>){
    const img=e.currentTarget,r=img.getBoundingClientRect()
    return {x:Math.max(0,Math.min(img.naturalWidth,(e.clientX-r.left)*img.naturalWidth/r.width)),
      y:Math.max(0,Math.min(img.naturalHeight,(e.clientY-r.top)*img.naturalHeight/r.height))}
  }
  function select(e:React.PointerEvent<HTMLImageElement>,finish=false){
    const a=drag.current
    if(!a||a.id!==e.pointerId||!tool)return
    const b=point(e)
    const x=Math.floor(Math.min(a.x,b.x)),y=Math.floor(Math.min(a.y,b.y))
    const width=Math.ceil(Math.max(a.x,b.x))-x,height=Math.ceil(Math.max(a.y,b.y))-y
    const rect={x,y,width,height,tool}
    if(!finish){
      const {naturalWidth:w,naturalHeight:h}=e.currentTarget
      show({x:x/w,y:y/h,width:width/w,height:height/h,tool})
      return
    }
    drag.current=null;show(undefined)
    if(width>=2&&height>=2)void update([...edits,rect])
  }
  return <><h1>{l('截圖分析','截图分析','截圖分析','Screenshot check','Analisar captura')}</h1>
    <div className="row upload"><label className="tonal"><Icon name="upload"/>{l('選擇圖片','选择图片','揀相','Choose image','Escolher imagem')}
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
        const f=e.target.files?.[0];e.target.value=''
        if(f){clear();void update([],f)}
      }}/>
    </label></div>
    {error&&<p role="alert">{l('圖片處理失敗，請重新選圖。上限','图片处理失败，请重新选图。上限','圖片處理失敗，請重新選圖。上限','Could not process the image. Please choose another. Limit','Falha ao processar a imagem. Escolha outra. Limite')} 8 MB · PNG / JPG / WebP</p>}
    {busy&&<p role="status">{l('正在本機處理圖片…','正在本机处理图片…','正在本機處理圖片…','Processing image on your device…','A processar imagem no dispositivo…')}</p>}
    {image&&<div className="editor">
      <div className="chips">
        {(['crop','black'] as const).map(mode=><button key={mode} disabled={busy} aria-pressed={tool===mode} onClick={()=>choose(tool===mode?undefined:mode)}>
          {mode==='crop'?l('裁剪','裁剪','裁剪','Crop','Recortar'):l('塗黑','涂黑','塗黑','Redact','Tapar')}</button>)}
        <button disabled={busy||!edits.length} onClick={()=>update(edits.slice(0,-1))}>{l('復原上一步','撤销上一步','復原上一步','Undo','Desfazer')}</button>
      </div>
      <p className="hint" role="status">{tool==='crop'?l('拖曳框選要保留的範圍，放開即裁剪。','拖动框选要保留的范围，松开即裁剪。','拖曳框選要保留的範圍，放開即裁剪。','Drag to select the area to keep; release to crop.','Arraste para selecionar a área a manter; largue para recortar.'):tool==='black'?l('拖曳塗黑私人資料，可多次操作。再按「塗黑」結束。','拖动涂黑私人资料，可多次操作。再按「涂黑」结束。','拖曳塗黑私人資料，可多次操作。再按「塗黑」結束。','Drag to black out private details. Tap "Redact" again when done.','Arraste para tapar dados pessoais. Prima «Tapar» novamente para terminar.'):l('已移除原圖定位等中繼資料。請塗黑姓名、帳號和驗證碼。','已移除原图定位等元数据。请涂黑姓名、账号和验证码。','已移除原圖定位等中繼資料。請塗黑姓名、帳號和驗證碼。','Location and other metadata have been stripped. Please redact names, accounts, and codes.','Metadados como a localização foram removidos. Tape nomes, contas e códigos.')}</p>
      <div className="edit-frame">
        <img src={image} alt={l('送出圖片預覽','发送图片预览','送出圖片預覽','Preview of image to send','Pré-visualização da imagem a enviar')} draggable={false} className={tool?'drawing':''}
          onPointerDown={e=>{
            if(!tool||busy||drag.current||e.button!==0)return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current={...point(e),id:e.pointerId}
          }} onPointerMove={e=>select(e)} onPointerUp={e=>select(e,true)}
          onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId){drag.current=null;show(undefined)}}}/>
        {box&&<span className={box.tool} style={{left:box.x*100+'%',top:box.y*100+'%',width:box.width*100+'%',height:box.height*100+'%'}}/>}
      </div>
    </div>}
    <div className="row"><button className="tonal" disabled={!image&&!error&&!busy} onClick={clear}><Icon name="delete"/>{t('清除')}</button>
      <button className="primary" disabled={!image||busy||error||!!box} onClick={analyze}>{l('預覽並分析','预览并分析','預覽並分析','Preview & analyze','Pré-visualizar e analisar')}<Icon name="arrow_forward"/></button></div>
  </>
}
