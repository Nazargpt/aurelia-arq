import { useEffect, useState } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
let request = null;

const fetchPhotos = () => {
  request = request || axios.get(`${API}/photos`).then((res) => (Array.isArray(res.data) ? res.data : []).map((p) => ({
    key: `foto-${p.id}`, cat: p.category, title: p.title, img: `${API}/photos/${p.id}/file`,
  }))).catch(() => { request = null; return []; });
  return request;
};

// Real event photos uploaded from the panel; one request shared by every section.
export const usePhotos = () => {
  const [photos, setPhotos] = useState([]);
  useEffect(() => {
    let alive = true;
    fetchPhotos().then((p) => alive && setPhotos(p));
    return () => { alive = false; };
  }, []);
  return photos;
};
