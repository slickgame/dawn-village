export const assetRoot='/images/hand-sign-practice/v247/';
export const poses=[['kaori','Kaori'],['toma','Toma'],['minori','Minori'],['sora','Sora'],['kohana','Kohana'],['nobu','Nobu'],['kiko','Kiko'],['ren','Ren'],['sade','Sade'],['jonin','Jōnin']];
export const icons=[['steady','Steady'],['push','Push'],['pair','Pair']];
export const views=Object.fromEntries([...poses.map(([id,label])=>[id,{label,kind:'pose',src:assetRoot+'poses/'+id+'.webp'}]),...icons.map(([id,label])=>[id,{label,kind:'icon',src:assetRoot+'icons/'+id+'.webp'}])]);
