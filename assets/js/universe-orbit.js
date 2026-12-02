import {Quaternion,Vector3,Euler} from 'three';

// Screen-space rotations compose on SO(3), so there are no latitude stops or poles.
export function createFreeOrbit(pitch=-.1,yaw=.2){
  const quaternion=new Quaternion().setFromEuler(new Euler(pitch,yaw,0));
  const delta=new Quaternion(),axis=new Vector3();
  return {
    quaternion,
    rotate(horizontal,vertical){
      const angle=Math.hypot(horizontal,vertical);
      if(!angle)return;
      axis.set(vertical,horizontal,0).multiplyScalar(1/angle);
      delta.setFromAxisAngle(axis,angle);
      quaternion.premultiply(delta).normalize();
    },
    sync(value){quaternion.copy(value).normalize();},
    reset(pitch=0,yaw=0){quaternion.setFromEuler(new Euler(pitch,yaw,0));},
  };
}
