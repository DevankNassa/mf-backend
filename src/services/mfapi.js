import axios from 'axios';

export async function fetchNav(schemeCode) {
  const res = await axios.get(`https://api.mfapi.in/mf/${schemeCode}`);
  return res.data.data;
}