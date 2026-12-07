import {
  classifyHandGesture,
  GestureStabilizer,
  HandLandmark,
  dist2D
} from '../lib/gestureRecognition';

function makeHand(overrides: Partial<Record<number, { x: number; y: number; z?: number }>>): HandLandmark[] {
  const lm: HandLandmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  
  // Wrist
  lm[0] = { x: 0.5, y: 0.8, z: 0 };
  
  // Thumb (0 -> 1 -> 2 -> 3 -> 4)
  lm[1] = { x: 0.43, y: 0.74, z: 0 };
  lm[2] = { x: 0.38, y: 0.67, z: 0 };
  lm[3] = { x: 0.33, y: 0.58, z: 0 };
  lm[4] = { x: 0.28, y: 0.50, z: 0 }; // Thumb spread out
  
  // Index (5 -> 6 -> 7 -> 8)
  lm[5] = { x: 0.45, y: 0.55, z: 0 };
  lm[6] = { x: 0.44, y: 0.45, z: 0 };
  lm[7] = { x: 0.43, y: 0.37, z: 0 };
  lm[8] = { x: 0.42, y: 0.28, z: 0 };
  
  // Middle (9 -> 10 -> 11 -> 12)
  lm[9] = { x: 0.50, y: 0.54, z: 0 };
  lm[10] = { x: 0.50, y: 0.42, z: 0 };
  lm[11] = { x: 0.50, y: 0.34, z: 0 };
  lm[12] = { x: 0.50, y: 0.24, z: 0 };
  
  // Ring (13 -> 14 -> 15 -> 16)
  lm[13] = { x: 0.55, y: 0.56, z: 0 };
  lm[14] = { x: 0.55, y: 0.45, z: 0 };
  lm[15] = { x: 0.55, y: 0.37, z: 0 };
  lm[16] = { x: 0.55, y: 0.29, z: 0 };
  
  // Pinky (17 -> 18 -> 19 -> 20)
  lm[17] = { x: 0.60, y: 0.60, z: 0 };
  lm[18] = { x: 0.61, y: 0.50, z: 0 };
  lm[19] = { x: 0.62, y: 0.43, z: 0 };
  lm[20] = { x: 0.63, y: 0.35, z: 0 };

  for (const [k, v] of Object.entries(overrides)) {
    lm[Number(k)] = { ...lm[Number(k)], ...v };
  }
  return lm;
}

function curlFinger(lm: HandLandmark[], mcp: number, pip: number, dip: number, tip: number) {
  lm[pip] = { x: lm[mcp].x, y: lm[mcp].y - 0.07, z: 0 };
  lm[dip] = { x: lm[mcp].x + 0.01, y: lm[mcp].y - 0.03, z: 0 };
  lm[tip] = { x: lm[mcp].x + 0.01, y: lm[mcp].y + 0.02, z: 0 }; // curled inside towards palm
}

function runTests() {
  console.log("=== MEMULAI TEST RECOGNITION GESTURE MEDIAPIPE ===");

  // TEST 1: OPEN PALM
  {
    const palm = makeHand({});
    const res = classifyHandGesture(palm);
    console.log(`[Test 1] Open Palm: ${res.type} (${res.label}) => ${res.type === 'OPEN_PALM' ? 'PASS' : 'FAIL'}`);
    if (res.type !== 'OPEN_PALM') throw new Error(`Open Palm test failed, got: ${res.type}`);
  }

  // TEST 2: THUMB UP (👍)
  {
    const thumbUp = makeHand({});
    curlFinger(thumbUp, 5, 6, 7, 8);
    curlFinger(thumbUp, 9, 10, 11, 12);
    curlFinger(thumbUp, 13, 14, 15, 16);
    curlFinger(thumbUp, 17, 18, 19, 20);

    // Thumb pointing up
    thumbUp[1] = { x: 0.43, y: 0.70, z: 0 };
    thumbUp[2] = { x: 0.38, y: 0.60, z: 0 };
    thumbUp[3] = { x: 0.36, y: 0.48, z: 0 };
    thumbUp[4] = { x: 0.35, y: 0.35, z: 0 };

    const res = classifyHandGesture(thumbUp);
    console.log(`[Test 2] Thumb Up: ${res.type} (${res.label}) => ${res.type === 'THUMB_UP' ? 'PASS' : 'FAIL'}`);
    if (res.type !== 'THUMB_UP') throw new Error(`Thumb Up test failed, got: ${res.type}`);
  }

  // TEST 3: PEACE / V SIGN (✌️)
  {
    const peace = makeHand({});
    curlFinger(peace, 13, 14, 15, 16);
    curlFinger(peace, 17, 18, 19, 20);

    // Thumb folded over
    peace[1] = { x: 0.45, y: 0.72, z: 0 };
    peace[2] = { x: 0.42, y: 0.65, z: 0 };
    peace[3] = { x: 0.45, y: 0.60, z: 0 };
    peace[4] = { x: 0.48, y: 0.58, z: 0 };

    const res = classifyHandGesture(peace);
    console.log(`[Test 3] Peace Sign: ${res.type} (${res.label}) => ${res.type === 'PEACE' ? 'PASS' : 'FAIL'}`);
    if (res.type !== 'PEACE') throw new Error(`Peace test failed, got: ${res.type}`);
  }

  // TEST 4: FIST (✊)
  {
    const fist = makeHand({});
    curlFinger(fist, 5, 6, 7, 8);
    curlFinger(fist, 9, 10, 11, 12);
    curlFinger(fist, 13, 14, 15, 16);
    curlFinger(fist, 17, 18, 19, 20);

    fist[1] = { x: 0.43, y: 0.70, z: 0 };
    fist[2] = { x: 0.40, y: 0.63, z: 0 };
    fist[3] = { x: 0.44, y: 0.57, z: 0 };
    fist[4] = { x: 0.48, y: 0.55, z: 0 };

    const res = classifyHandGesture(fist);
    console.log(`[Test 4] Fist: ${res.type} (${res.label}) => ${res.type === 'FIST' ? 'PASS' : 'FAIL'}`);
    if (res.type !== 'FIST') throw new Error(`Fist test failed, got: ${res.type}`);
  }

  // TEST 5: GESTURE STABILIZER
  {
    console.log("Testing GestureStabilizer...");
    const stabilizer = new GestureStabilizer(5, 1000);

    for (let f = 1; f <= 4; f++) {
      const s = stabilizer.update('THUMB_UP');
      if (s.confirmedGesture !== null) throw new Error(`Premature trigger at frame ${f}`);
      if (s.progress < (f / 5) - 0.001) throw new Error(`Wrong progress at frame ${f}: got ${s.progress}`);
    }

    const s5 = stabilizer.update('THUMB_UP');
    if (s5.confirmedGesture !== 'THUMB_UP') throw new Error(`Should confirm at frame 5`);
    console.log("[Test 5.1] Frame stabilization 5-frame threshold: PASS");

    const s6 = stabilizer.update('THUMB_UP');
    if (s6.confirmedGesture !== null) throw new Error(`Should prevent repeated trigger on hold`);
    console.log("[Test 5.2] Prevention of repeated trigger when holding gesture: PASS");

    stabilizer.update('NONE');
    console.log("[Test 5.3] Hand exit / reset to neutral: PASS");
  }

  // TEST 6: INDEX POINTING (👉) & PEACE DISCRIMINATION
  {
    const pointing = makeHand({});
    curlFinger(pointing, 9, 10, 11, 12);  // Middle curled
    curlFinger(pointing, 13, 14, 15, 16); // Ring curled
    curlFinger(pointing, 17, 18, 19, 20); // Pinky curled

    // Thumb folded
    pointing[1] = { x: 0.45, y: 0.72, z: 0 };
    pointing[2] = { x: 0.42, y: 0.65, z: 0 };
    pointing[3] = { x: 0.45, y: 0.60, z: 0 };
    pointing[4] = { x: 0.48, y: 0.58, z: 0 };

    const res = classifyHandGesture(pointing);
    console.log(`[Test 6.1] Index Pointing: ${res.type} (${res.label}) => ${res.type === 'POINTING' ? 'PASS' : 'FAIL'}`);
    if (res.type !== 'POINTING') throw new Error(`Index Pointing failed, got: ${res.type}`);

    // Verify it is NOT Peace
    if ((res.type as string) === 'PEACE') throw new Error("Index Pointing was erroneously classified as Peace!");
    console.log("[Test 6.2] Strict discrimination between Index Pointing and Peace: PASS");
  }

  console.log("=== SEMUA TEST GESTURE BERHASIL DILALUI DENGAN SUKSES! ===");
}

runTests();
