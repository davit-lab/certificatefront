
import Gun from 'gun';
import { QuizResults } from '../types';

const gun = Gun({
  peers: [
    'https://gun-manhattan.herokuapp.com/gun',
    'https://peer.wall.org/gun',
    'https://gundb-relay.herokuapp.com/gun'
  ],
  localStorage: true
});

const BASE_KEY = 'georgia_web_academy_exam_v3_secure';
const certRegistry = gun.get(`${BASE_KEY}_certificates`);

export const db = {
  saveCertificate: (certId: string, data: QuizResults) => {
    certRegistry.get(certId).put(data);
  },

  getCertificate: (certId: string, callback: (data: QuizResults | null) => void) => {
    certRegistry.get(certId).once((data: any) => {
      if (data && data.userName) {
        const { _, ...cleanData } = data;
        callback(cleanData as QuizResults);
      } else {
        callback(null);
      }
    });
  }
};
