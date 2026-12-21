// Visor 3D compartido. Cada página HTML aporta su modelo en un
// <script type="text/plain" id="obj"> y carga este fichero con <script src="visor.js">.
(async () => {
  const aviso = document.createElement('div');
  aviso.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);' +
    'color:#c9d4e3;font:15px/1.5 system-ui,sans-serif;text-align:center;max-width:32em;padding:1em;';
  document.body.appendChild(aviso);

  try {
    const THREE = await import('three');
    const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');

    const texto = document.getElementById('obj').textContent.trim();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.01, 100);
    camera.position.set(0, 0, 3);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(innerWidth, innerHeight);
    document.body.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dir = new THREE.DirectionalLight(0xffffff, 1.4);
    dir.position.set(3, 5, 4);
    scene.add(dir);

    const obj = new OBJLoader().parse(texto);
    if (!obj.children.length) throw new Error('el modelo no contiene geometría');
    obj.traverse((child) => {
      if (child.isMesh) {
        child.geometry.computeVertexNormals();
        child.material = new THREE.MeshStandardMaterial({
          color: 0xc9d4e3,
          metalness: 0.1,
          roughness: 0.55,
          side: THREE.DoubleSide
        });
      }
    });

    const box = new THREE.Box3().setFromObject(obj);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length() || 1;
    obj.position.sub(center);
    obj.scale.setScalar(2 / size);
    scene.add(obj);

    addEventListener('resize', () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });

    (function loop() {
      requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
    })();
  } catch (err) {
    console.error(err);
    aviso.textContent = 'Error: ' + err.message;
  }
})();
