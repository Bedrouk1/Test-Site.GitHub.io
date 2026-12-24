/* BEDROUK ambient crystal — a quiet, site-wide 3D background */
(() => {
  'use strict';
  if (document.querySelector('.bedrouk-ambient')) return;
  const layer=document.createElement('div');
  layer.className='bedrouk-ambient';
  layer.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');
  canvas.id='bedroukAmbientCanvas';
  layer.appendChild(canvas);
  document.body.prepend(layer);

  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  const mobile=window.matchMedia?.('(max-width: 700px)').matches??false;
  const fallback=()=>layer.classList.add('is-fallback');
  const makeFallback=()=>{
    layer.innerHTML='<div class="ambient-fallback"><i class="ambient-ring ring-a"></i><i class="ambient-ring ring-b"></i><i class="ambient-ring ring-c"></i><i class="ambient-gem"></i></div>';
    fallback();
  };

  async function start(){
    if(reduced||mobile){makeFallback();return;}
    try{
      const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js');
      const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1:1.35));
      renderer.setClearColor(0x000000,0);
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.18;

      const scene=new THREE.Scene();
      const camera=new THREE.PerspectiveCamera(38,1,.1,40);
      camera.position.set(0,0,8);
      scene.add(new THREE.HemisphereLight(0xe9d9ff,0x10071c,1.25));
      const key=new THREE.PointLight(0xb77aff,27,13,2);key.position.set(2.4,2.6,4);scene.add(key);
      const rim=new THREE.PointLight(0x6d32c8,34,12,2);rim.position.set(-2,-1,-2);scene.add(rim);
      const core=new THREE.PointLight(0xc28bff,13,4,2);scene.add(core);

      const group=new THREE.Group();scene.add(group);
      const metal=new THREE.MeshStandardMaterial({color:0x17121f,metalness:.94,roughness:.24});
      const trim=new THREE.MeshStandardMaterial({color:0x342344,metalness:.9,roughness:.22,emissive:0x170727,emissiveIntensity:.35});
      const glow=new THREE.MeshBasicMaterial({color:0xb78aff,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false});
      const rings=[
        new THREE.Mesh(new THREE.TorusGeometry(1.34,.055,12,120),metal),
        new THREE.Mesh(new THREE.TorusGeometry(1.43,.018,8,120),trim),
        new THREE.Mesh(new THREE.TorusGeometry(1.2,.012,8,120),glow)
      ];
      rings[0].rotation.set(.9,.15,-.32);rings[1].rotation.set(1.12,-.72,.1);rings[2].rotation.set(.22,.1,.78);
      rings.forEach(r=>group.add(r));

      const gemGeometry=new THREE.IcosahedronGeometry(.86,1);
      const pos=gemGeometry.attributes.position;
      for(let n=0;n<pos.count;n++){
        const x=pos.getX(n),y=pos.getY(n),z=pos.getZ(n);
        const seed=Math.sin((n+1)*78.233)*43758.5453;
        const jitter=((seed-Math.floor(seed))-.5)*.09;
        pos.setXYZ(n,x*(1+jitter),y*(1+jitter),z*(1+jitter));
      }
      gemGeometry.computeVertexNormals();
      const gemMaterial=new THREE.MeshPhysicalMaterial({
        color:0x9560e9,emissive:0x401080,emissiveIntensity:.7,
        metalness:.16,roughness:.19,clearcoat:1,clearcoatRoughness:.1,
        transmission:.12,thickness:.7,flatShading:true
      });
      const gem=new THREE.Mesh(gemGeometry,gemMaterial);gem.scale.set(1,1.1,.9);group.add(gem);
      const edges=new THREE.LineSegments(new THREE.EdgesGeometry(gemGeometry,15),new THREE.LineBasicMaterial({color:0xd9baff,transparent:true,opacity:.24}));
      edges.scale.copy(gem.scale);group.add(edges);
      const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.36,0),new THREE.MeshBasicMaterial({color:0xd6a5ff,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));
      group.add(inner);core.position.set(0,0,.1);

      const particleCount=mobile?100:230,arr=new Float32Array(particleCount*3);
      for(let n=0;n<particleCount;n++){
        const a=Math.random()*Math.PI*2,r=2+Math.random()*2.2;
        arr[n*3]=Math.cos(a)*r;arr[n*3+1]=(Math.random()-.5)*5;arr[n*3+2]=-1.5+Math.sin(a)*r;
      }
      const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.BufferAttribute(arr,3));
      const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0xb78aff,size:mobile ? .014 : .011,transparent:true,opacity:.42,depthWrite:false}));
      scene.add(particles);

      const pointer={x:0,y:0};
      const onMove=e=>{
        if(e.pointerType==='touch')return;
        pointer.x=(e.clientX/Math.max(innerWidth,1)-.5)*2;
        pointer.y=(e.clientY/Math.max(innerHeight,1)-.5)*2;
      };
      window.addEventListener('pointermove',onMove,{passive:true});
      const resize=()=>{
        const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),aspect=w/h;
        camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
        group.position.set(aspect>1?Math.min(aspect*1.15,2.1):aspect*.55,.18,-.15);
        const scale=aspect>1?1.12:.84;
        group.scale.setScalar(scale);
        renderer.render(scene,camera);
      };
      window.addEventListener('resize',resize,{passive:true});resize();
      let visible=true;
      const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;sync()});
      observer.observe(document.documentElement);
      const clock=new THREE.Clock();
      const animate=()=>{
        const t=clock.getElapsedTime();
        group.rotation.y=t*.075+pointer.x*.08;
        group.rotation.x=Math.sin(t*.19)*.055+pointer.y*.045;
        rings[1].rotation.z=-t*.035;
        rings[2].rotation.y=.78+Math.sin(t*.17)*.06;
        gem.rotation.y=t*.13;inner.rotation.y=-t*.2;edges.rotation.copy(gem.rotation);
        core.intensity=10+Math.sin(t*.9)*3;
        particles.rotation.y=t*.009;
        renderer.render(scene,camera);
      };
      const sync=()=>{
        const active=visible&&!document.hidden&&!reduced;
        renderer.setAnimationLoop(active?animate:null);
        if(!active)renderer.render(scene,camera);
      };
      document.addEventListener('visibilitychange',sync);sync();
      window.addEventListener('pagehide',()=>{
        renderer.setAnimationLoop(null);observer.disconnect();
        window.removeEventListener('resize',resize);window.removeEventListener('pointermove',onMove);
        gemGeometry.dispose();particleGeo.dispose();renderer.dispose();
      },{once:true});
    }catch(error){
      console.warn('BEDROUK ambient crystal: using CSS fallback.',error);
      makeFallback();
    }
  }
  start();
})();
