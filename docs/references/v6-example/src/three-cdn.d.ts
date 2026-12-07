declare module 'three' {
  const THREE: any;
  export = THREE;
}
declare module 'three/addons/*' {
  const content: any;
  export default content;
}