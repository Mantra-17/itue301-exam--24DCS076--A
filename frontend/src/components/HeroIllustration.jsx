// Isometric depot scene drawn with plain SVG polygons (no images, no gradients).
// Every 3D point (x, y, z) is converted to a 2D screen point with the iso() helper,
// and each box is drawn as 3 visible faces: top, right side (x face) and left side (y face).

const COS30 = 0.866;
const SIN30 = 0.5;

function iso(x, y, z = 0) {
  return [(x - y) * COS30, (x + y) * SIN30 - z];
}

function points(list) {
  return list.map(([x, y, z]) => iso(x, y, z).join(',')).join(' ');
}

// One solid box. colors = [top, xFace (right), yFace (left)]
function Box({ x, y, z = 0, w, d, h, colors }) {
  const [top, xFace, yFace] = colors;
  return (
    <g>
      <polygon
        fill={yFace}
        points={points([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])}
      />
      <polygon
        fill={xFace}
        points={points([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])}
      />
      <polygon
        fill={top}
        points={points([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])}
      />
    </g>
  );
}

// Text lying flat on a y-face (reads along +x) or on an x-face (reads along -y)
function FaceText({ x, y, z, face = 'y', size = 12, color, weight = 600, children }) {
  const [sx, sy] = iso(x, y, z);
  const matrix = face === 'y' ? `matrix(${COS30},${SIN30},0,1,${sx},${sy})` : `matrix(${COS30},${-SIN30},0,1,${sx},${sy})`;
  return (
    <text transform={matrix} fontSize={size} fontWeight={weight} fill={color} fontFamily="DM Sans, sans-serif">
      {children}
    </text>
  );
}

// Text lying flat on a top face (reads along +x)
function TopText({ x, y, z, size = 12, color, weight = 600, children }) {
  const [sx, sy] = iso(x, y, z);
  return (
    <text
      transform={`matrix(${COS30},${SIN30},${-COS30},${SIN30},${sx},${sy})`}
      fontSize={size}
      fontWeight={weight}
      fill={color}
      fontFamily="DM Sans, sans-serif"
    >
      {children}
    </text>
  );
}

function Tree({ x, y, z = 0 }) {
  const [cx, cy] = iso(x + 5, y + 5, z + 42);
  return (
    <g>
      <Box x={x} y={y} z={z} w={10} d={10} h={26} colors={['#8a6a4a', '#6f5238', '#7d5e40']} />
      <circle cx={cx} cy={cy} r={22} fill="#6f8f52" />
      <circle cx={cx - 8} cy={cy + 6} r={14} fill="#5f7d45" />
      <circle cx={cx + 9} cy={cy - 8} r={11} fill="#82a163" />
    </g>
  );
}

function Parcel({ x, y, z, size = 20 }) {
  const [tx, ty] = iso(x + size / 2, y, z + size);
  const [bx, by] = iso(x + size / 2, y + size, z + size);
  return (
    <g>
      <Box x={x} y={y} z={z} w={size} d={size} h={size * 0.8} colors={['#e2b27c', '#b98552', '#cf9b63']} />
      {/* tape across the lid */}
      <line x1={tx} y1={ty} x2={bx} y2={by} stroke="#f1d3ad" strokeWidth="3" />
    </g>
  );
}

const ORANGE = ['#f07a33', '#c24a08', '#e8590c'];
const WHITE = ['#ffffff', '#e9e1d6', '#f6f1ea'];

function HeroIllustration() {
  return (
    <svg
      className="hero-illustration"
      viewBox="-240 -95 545 420"
      role="img"
      aria-label="A SwiftParcel depot loading parcels onto a delivery van"
    >
      {/* ground platform */}
      <Box x={0} y={0} z={-16} w={340} d={260} h={16} colors={['#f3e9dd', '#dcc8b3', '#e7d7c4']} />

      {/* soft shadows on the ground */}
      <polygon fill="rgba(60,40,20,0.07)" points={points([[60, 140, 0], [190, 140, 0], [250, 190, 0], [120, 190, 0]])} />

      {/* depot building */}
      <Box x={60} y={40} w={130} d={100} h={110} colors={WHITE} />
      {/* door opening on the front face */}
      <polygon fill="#9e3b05" points={points([[84, 140, 0], [150, 140, 0], [150, 140, 72], [84, 140, 72]])} />
      <polygon fill="#e8590c" points={points([[90, 140, 0], [150, 140, 0], [150, 140, 66], [90, 140, 66]])} />
      <polygon fill="#c24a08" points={points([[90, 140, 52], [150, 140, 52], [150, 140, 66], [90, 140, 66]])} />
      <FaceText x={72} y={140} z={86} size={20} weight={700} color="#1c1b19">
        swiftparcel<tspan fill="#e8590c">.</tspan>
      </FaceText>

      {/* orange panel next to the building */}
      <Box x={194} y={22} w={10} d={96} h={150} colors={ORANGE} />
      <FaceText x={204} y={104} z={128} face="x" size={11} weight={500} color="#ffe3cf">
        Packages
      </FaceText>
      <FaceText x={204} y={104} z={114} face="x" size={11} weight={500} color="#ffe3cf">
        People
      </FaceText>
      <FaceText x={204} y={104} z={100} face="x" size={11} weight={500} color="#ffe3cf">
        Possibilities
      </FaceText>

      {/* planter with a tree, in front of the panel */}
      <Box x={228} y={58} w={30} d={30} h={10} colors={WHITE} />
      <Tree x={238} y={68} z={10} />

      {/* conveyor road with an orange edge */}
      <Box x={0} y={146} w={340} d={44} h={4} colors={['#2f2d2a', '#1c1b19', '#23211f']} />
      <Box x={0} y={190} w={340} d={3} h={6} colors={ORANGE} />

      {/* parcels on the belt */}
      <Parcel x={100} y={150} z={4} />
      <Parcel x={136} y={158} z={4} size={18} />
      <Parcel x={170} y={154} z={4} size={22} />

      {/* signpost */}
      <Box x={304} y={104} w={4} d={4} h={96} colors={['#b9b0a4', '#8f877c', '#a39a8e']} />
      <Box x={286} y={108} w={54} d={6} h={13} z={78} colors={WHITE} />
      <Box x={286} y={108} w={54} d={6} h={13} z={60} colors={WHITE} />
      <Box x={286} y={108} w={54} d={6} h={13} z={42} colors={WHITE} />
      <FaceText x={294} y={114} z={81} size={9} weight={700} color="#1c1b19">Faster</FaceText>
      <FaceText x={294} y={114} z={63} size={9} weight={700} color="#1c1b19">Safer</FaceText>
      <FaceText x={294} y={114} z={45} size={9} weight={700} color="#1c1b19">Closer</FaceText>

      {/* delivery van */}
      <polygon fill="rgba(30,20,10,0.18)" points={points([[206, 154, 4], [292, 154, 4], [296, 192, 4], [210, 192, 4]])} />
      <Box x={204} y={154} z={10} w={62} d={32} h={40} colors={WHITE} />
      <Box x={266} y={154} z={10} w={24} d={32} h={28} colors={WHITE} />
      {/* windscreen and side window */}
      <polygon fill="#2f3a44" points={points([[290, 158, 22], [290, 182, 22], [290, 182, 34], [290, 158, 34]])} />
      <polygon fill="#2f3a44" points={points([[270, 186, 22], [286, 186, 22], [286, 186, 34], [270, 186, 34]])} />
      {/* headlight */}
      <polygon fill="#ffd08a" points={points([[290, 160, 14], [290, 166, 14], [290, 166, 18], [290, 160, 18]])} />
      {/* orange stripe and logo on the side */}
      <polygon fill="#e8590c" points={points([[204, 186, 18], [266, 186, 18], [266, 186, 22], [204, 186, 22]])} />
      <FaceText x={212} y={186} z={34} size={11} weight={700} color="#1c1b19">
        swiftparcel<tspan fill="#e8590c">.</tspan>
      </FaceText>
      {/* wheels */}
      {[218, 276].map((wx) => {
        const [cx, cy] = iso(wx, 186, 9);
        return (
          <g key={wx}>
            <ellipse cx={cx} cy={cy} rx={8} ry={9} fill="#1c1b19" />
            <ellipse cx={cx} cy={cy} rx={3.5} ry={4} fill="#9a958d" />
          </g>
        );
      })}

      {/* tag lying on the platform */}
      <Box x={24} y={206} w={100} d={40} h={6} colors={WHITE} />
      <TopText x={34} y={232} z={6} size={13} weight={600} color="#6f6a63">
        More than delivery
      </TopText>

      {/* tree at the front of the platform */}
      <Tree x={150} y={214} />
    </svg>
  );
}

export default HeroIllustration;
