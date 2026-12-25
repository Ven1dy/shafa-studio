/* Модель USDZ */
import { parts3, MATS, TT, phase, END } from './model3.js';
import { r5 } from './units.js';
import { zip } from './zip.js';

export function usdz(b, jpg, o) {
  o = o || {};
  const M = parts3(b, o.all),
    used = MATS(o.tint).filter(m => M.O.some(q => q.mat === m.k)),
    F = 24,
    vec = (a, n) => {
      const r = [];
      for (let i = 0; i < a.length; i += n) r.push('(' + a.slice(i, i + n).join(', ') + ')');
      return '[' + r.join(', ') + ']';
    };
  // детали одной группы и материала сливаются в одну сетку: телефону легче
  const mesh = (g, m) => {
    const S = { P: [], N: [], U: [], I: [] };
    for (const q of M.O)
      if (q.g === g && q.mat === m.k) {
        const k = S.P.length / 3;
        S.P.push(...q.S.P);
        S.N.push(...q.S.N);
        S.U.push(...q.S.U);
        for (let i = 0; i < q.S.P.length / 3; i++) S.I.push(i + k);
      }
    if (!S.P.length) return '';
    return `def Xform "p_${m.k}"\n{\ndef Mesh "m_${m.k}" (\n prepend apiSchemas = ["MaterialBindingAPI"]\n)\n{\n int[] faceVertexCounts = [${Array(
      S.I.length / 4,
    )
      .fill(4)
      .join(
        ', ',
      )}]\n int[] faceVertexIndices = [${S.I.join(', ')}]\n rel material:binding = </Garderob/Looks/${m.k}>\n normal3f[] normals = ${vec(S.N, 3)} (\n  interpolation = "vertex"\n )\n point3f[] points = ${vec(S.P, 3)}\n texCoord2f[] primvars:st = ${vec(S.U, 2)} (\n  interpolation = "vertex"\n )\n uniform token subdivisionScheme = "none"\n}\n}\n`;
  };
  const smp = f => '{\n' + TT.map(t => `  ${r5(t * F)}: ${f(t)},`).join('\n') + '\n }',
    grp = g => {
      const door = g.m.t === 'door',
        o3 = g.o.map(v => r5(v / 1000));
      return `def Xform "g_${g.id}"\n{\n${door ? ` double3 xformOp:translate = (${o3.join(', ')})\n float xformOp:rotateY.timeSamples = ${smp(t => r5((-g.m.dir * phase(g.id, t) * 1.6 * 180) / Math.PI))}\n uniform token[] xformOpOrder = ["xformOp:translate", "xformOp:rotateY"]` : ` double3 xformOp:translate.timeSamples = ${smp(t => `(${r5((g.m.dir * g.m.dist * phase(g.id, t)) / 1000)}, 0, 0)`)}\n uniform token[] xformOpOrder = ["xformOp:translate"]`}\n${used.map(m => mesh(g.id, m)).join('')}}\n`;
    };
  const look = m => {
    const P = `/Garderob/Looks/${m.k}`;
    return `def Material "${m.k}"\n{\n token outputs:surface.connect = <${P}/Surface.outputs:surface>\n def Shader "Surface"\n {\n  uniform token info:id = "UsdPreviewSurface"\n  color3f inputs:diffuseColor${m.tex ? `.connect = <${P}/Tex.outputs:rgb>` : ` = (${m.rgb.join(', ')})`}\n  float inputs:metallic = ${m.m}\n  float inputs:roughness = ${m.r}\n  int inputs:useSpecularWorkflow = 0\n  token outputs:surface\n }\n${m.tex ? ` def Shader "St"\n {\n  uniform token info:id = "UsdPrimvarReader_float2"\n  string inputs:varname = "st"\n  float2 outputs:result\n }\n def Shader "Tex"\n {\n  uniform token info:id = "UsdUVTexture"\n  asset inputs:file = @textures/dub.jpg@\n  token inputs:sourceColorSpace = "sRGB"\n  float2 inputs:st.connect = <${P}/St.outputs:result>\n  token inputs:wrapS = "mirror"\n  token inputs:wrapT = "mirror"\n  float3 outputs:rgb\n }\n` : ''}}\n`;
  };
  const a = `#usda 1.0\n(\n defaultPrim = "Garderob"\n endTimeCode = ${END * F}\n framesPerSecond = ${F}\n metersPerUnit = 1\n startTimeCode = 0\n timeCodesPerSecond = ${F}\n upAxis = "Y"\n)\n\ndef Xform "Garderob" (\n kind = "component"\n)\n{\ndef Xform "Body"\n{\n double3 xformOp:translate = (${M.root.map(r5).join(', ')})\n uniform token[] xformOpOrder = ["xformOp:translate"]\n${used.map(m => mesh('', m)).join('')}${M.G.map(grp).join('')}}\ndef Scope "Looks"\n{\n${used.map(look).join('')}}\n}\n`;
  return zip([['model.usda', a], ...(used.some(m => m.tex) ? [['textures/dub.jpg', jpg]] : [])], 64);
}
