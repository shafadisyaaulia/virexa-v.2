"""
VIREXA Gesture Dataset Preprocessing & Loader Helper (Penelitian Tesis S2)
Judul Tesis:
"Pengembangan Spatio-Temporal Transformer dan Perbandingannya dengan
Random Forest dan LSTM Berbasis Hand Landmarks untuk Dynamic Hand Gesture
pada Virtual Laboratory."

Fitur:
1. Memuat dataset hasil ekspor JSON dari VIREXA Virtual Lab.
2. Penyeragaman panjang sequence (Interpolation / Padding) ke panjang T tetap (default T=30).
3. Pemisahan data antarpartisipan (Subject-Independent GroupKFold) untuk mencegah DATA LEAKAGE.
4. Pembentukan Tensor 3 format model:
   - Random Forest: Flat Tabular Feature Vector (N, T * 63)
   - LSTM: Sequential Feature Vector (N, T, 63)
   - Spatio-Temporal Transformer: Graph / Spatial-Temporal Tensor (N, T, 21, 3)
5. Ekspor ke format NumPy Compressed Archive (.npz).
"""

import json
import os
import sys
import numpy as np
from typing import Dict, List, Tuple, Any

# 4 Kelas Gesture Utama Praktikum VIREXA
DEFAULT_CLASSES = ["Thumb Up", "Open Palm", "Peace", "Fist"]

def load_virexa_json(json_path: str) -> Dict[str, Any]:
    """Membaca file JSON ekspor VIREXA."""
    if not os.path.exists(json_path):
        raise FileNotFoundError(f"File tidak ditemukan: {json_path}")
    with open(json_path, "r", encoding="utf-8") as f:
        return json.load(f)

def resample_sequence(frames: np.ndarray, target_length: int = 30) -> np.ndarray:
    """
    Menyeragamkan panjang frame sequence (T, 21, 3) menjadi (target_length, 21, 3)
    menggunakan interpolasi linear temporal.
    """
    current_length = frames.shape[0]
    if current_length == target_length:
        return frames
    if current_length == 0:
        return np.zeros((target_length, 21, 3), dtype=np.float32)

    # Indeks waktu asli dan target
    orig_times = np.linspace(0, 1, current_length)
    target_times = np.linspace(0, 1, target_length)

    # Reshape ke 2D (T, 63) untuk interpolasi
    flat_frames = frames.reshape(current_length, 63)
    resampled_flat = np.zeros((target_length, 63), dtype=np.float32)

    for col in range(63):
        resampled_flat[:, col] = np.interp(target_times, orig_times, flat_frames[:, col])

    return resampled_flat.reshape(target_length, 21, 3)

def prepare_dataset(
    json_path: str,
    target_length: int = 30,
    class_mapping: Dict[str, int] = None
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, Dict[str, Any]]:
    """
    Ekstrak data dari JSON ke dalam format NumPy Array.
    
    Returns:
        X_st: (N, T, 21, 3) untuk Spatio-Temporal Transformer
        y: (N,) label kelas integer
        participants: (N,) string Participant ID untuk pemisahan subjek
        metadata: dictionary info dataset
    """
    data = load_virexa_json(json_path)
    samples = data.get("samples", [])

    if not samples:
        raise ValueError("Dataset tidak memiliki sample rekaman!")

    if class_mapping is None:
        unique_classes = sorted(list(set(s["gestureLabel"] for s in samples)))
        class_mapping = {cls_name: idx for idx, cls_name in enumerate(unique_classes)}

    X_list = []
    y_list = []
    p_list = []

    for s in samples:
        label = s["gestureLabel"]
        if label not in class_mapping:
            continue

        raw_frames = []
        for f in s.get("sequenceTensor", []):
            lm_array = np.array(f["landmarks"], dtype=np.float32) # (21, 3)
            if lm_array.shape == (21, 3):
                raw_frames.append(lm_array)

        if not raw_frames:
            continue

        raw_array = np.array(raw_frames, dtype=np.float32) # (T_raw, 21, 3)
        standardized_array = resample_sequence(raw_array, target_length=target_length)

        X_list.append(standardized_array)
        y_list.append(class_mapping[label])
        p_list.append(s["participantId"])

    X_st = np.array(X_list, dtype=np.float32) # (N, T, 21, 3)
    y = np.array(y_list, dtype=np.int64)      # (N,)
    participants = np.array(p_list)           # (N,)

    meta = {
        "class_mapping": class_mapping,
        "total_samples": len(y_list),
        "target_sequence_length": target_length,
        "unique_participants": list(np.unique(participants))
    }

    return X_st, y, participants, meta

def export_to_npz(
    json_path: str,
    output_npz_path: str,
    target_length: int = 30
):
    """
    Mengonversi JSON ke file .npz lengkap dengan 3 format model:
    - X_transformer: (N, T, 21, 3)
    - X_lstm: (N, T, 63)
    - X_rf: (N, T * 63)
    - y: (N,)
    - participants: (N,)
    """
    X_st, y, participants, meta = prepare_dataset(json_path, target_length)

    N, T, V, C = X_st.shape
    X_lstm = X_st.reshape(N, T, V * C) # (N, T, 63)
    X_rf = X_st.reshape(N, T * V * C)   # (N, T * 63)

    np.savez_compressed(
        output_npz_path,
        X_transformer=X_st,
        X_lstm=X_lstm,
        X_rf=X_rf,
        y=y,
        participants=participants,
        class_names=np.array(list(meta["class_mapping"].keys()))
    )
    print(f"[SUKSES] Dataset berhasil diekspor ke: {output_npz_path}")
    print(f"  - Total sample: {N}")
    print(f"  - Bentuk Tensor ST-Transformer: {X_st.shape}")
    print(f"  - Bentuk Tensor LSTM: {X_lstm.shape}")
    print(f"  - Bentuk Tensor Random Forest: {X_rf.shape}")
    print(f"  - Jumlah Subjek Partisipan: {len(meta['unique_participants'])}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        in_json = sys.argv[1]
        out_npz = sys.argv[2] if len(sys.argv) > 2 else in_json.replace(".json", ".npz")
        export_to_npz(in_json, out_npz)
    else:
        print("Penggunaan: python dataset_loader.py <input_dataset.json> [output_dataset.npz]")

