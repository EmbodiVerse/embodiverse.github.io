export function previewCamera(dimensions,aspect){
  const [width,height,depth]=dimensions;
  const elevation=Math.PI/10,radius=Math.hypot(width,depth)/2,halfHeight=height/2;
  // Tight perspective fit for the full rotating bounding cylinder, with a 6% border.
  const sin=Math.sin(elevation),cos=Math.cos(elevation),tan=Math.tan(35*Math.PI/360)*.94;
  const vertical=halfHeight*cos/tan+radius*cos+Math.abs(halfHeight*sin-radius*sin/tan);
  const horizontal=halfHeight*sin+radius*Math.hypot(cos,1/(tan*Math.max(.1,aspect)));
  const distance=Math.max(vertical,horizontal);
  return {distance,elevation};
}

export function previewViewport(rect,width,height){
  const padding=Math.min(8,rect.width*.025),left=rect.left+padding,top=rect.top+padding;
  const w=rect.width-padding*2,h=rect.height-padding*2;
  const x=Math.max(0,left),y=Math.max(0,height-top-h);
  const clipWidth=Math.min(width,left+w)-x,clipHeight=Math.min(height,height-top)-y;
  if(w<=0||h<=0||clipWidth<=0||clipHeight<=0)return null;
  return {left,bottom:height-top-h,width:w,height:h,x,y,clipWidth,clipHeight};
}
