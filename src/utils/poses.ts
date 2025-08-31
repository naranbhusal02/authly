// Predefined poses with descriptions and example images
export interface PoseData {
  id: string;
  description: string;
  detailedDescription: string;
  imageUrl: string;
  verificationPrompt: string;
}

export const AVAILABLE_POSES: PoseData[] = [
  {
    id: 'right_hand_wave',
    description: 'Right hand raised up waving',
    detailedDescription: 'Raise your right hand up in the air with palm facing forward, like you are waving hello',
    imageUrl: 'https://images.pexels.com/photos/3768911/pexels-photo-3768911.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person with their right hand raised up in the air, palm facing forward, like they are waving or saying hello'
  },
  {
    id: 'peace_sign',
    description: 'Peace sign with right hand',
    detailedDescription: 'Hold up your right hand making a peace sign (V shape) with your index and middle finger',
    imageUrl: 'https://images.pexels.com/photos/1139743/pexels-photo-1139743.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person making a peace sign with their right hand, showing index and middle finger in a V shape'
  },
  {
    id: 'thumbs_up',
    description: 'Thumbs up gesture',
    detailedDescription: 'Give a thumbs up with your right hand, thumb pointing upward',
    imageUrl: 'https://images.pexels.com/photos/1484759/pexels-photo-1484759.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person giving a thumbs up gesture with their right hand, thumb pointing upward'
  },
  {
    id: 'pointing_up',
    description: 'Pointing finger up',
    detailedDescription: 'Point your right index finger straight up toward the ceiling',
    imageUrl: 'https://images.pexels.com/photos/1484794/pexels-photo-1484794.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person pointing their right index finger straight up toward the ceiling'
  },
  {
    id: 'hand_on_hip',
    description: 'Hand on hip pose',
    detailedDescription: 'Place your right hand on your right hip with elbow pointing outward',
    imageUrl: 'https://images.pexels.com/photos/1484801/pexels-photo-1484801.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person with their right hand placed on their right hip, elbow pointing outward'
  },
  {
    id: 'salute',
    description: 'Military salute',
    detailedDescription: 'Make a military salute with your right hand touching your forehead',
    imageUrl: 'https://images.pexels.com/photos/1484802/pexels-photo-1484802.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person making a military salute with their right hand touching their forehead'
  },
  {
    id: 'ok_sign',
    description: 'OK hand sign',
    detailedDescription: 'Make an OK sign with your right hand (thumb and index finger forming a circle)',
    imageUrl: 'https://images.pexels.com/photos/1484803/pexels-photo-1484803.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person making an OK sign with their right hand, thumb and index finger forming a circle'
  },
  {
    id: 'crossed_arms',
    description: 'Arms crossed over chest',
    detailedDescription: 'Cross both arms over your chest with hands touching opposite shoulders',
    imageUrl: 'https://images.pexels.com/photos/1484804/pexels-photo-1484804.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person with both arms crossed over their chest, hands touching opposite shoulders'
  },
  {
    id: 'hand_behind_head',
    description: 'Hand behind head',
    detailedDescription: 'Place your right hand behind your head with elbow pointing to the side',
    imageUrl: 'https://images.pexels.com/photos/1484805/pexels-photo-1484805.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person with their right hand placed behind their head, elbow pointing to the side'
  },
  {
    id: 'finger_gun',
    description: 'Finger gun gesture',
    detailedDescription: 'Make a finger gun with your right hand (index finger pointing forward, thumb up)',
    imageUrl: 'https://images.pexels.com/photos/1484806/pexels-photo-1484806.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    verificationPrompt: 'Person making a finger gun gesture with their right hand, index finger pointing forward and thumb pointing up'
  }
];

export function getRandomPose(): PoseData {
  const randomIndex = Math.floor(Math.random() * AVAILABLE_POSES.length);
  return AVAILABLE_POSES[randomIndex];
}

export function getPoseById(id: string): PoseData | undefined {
  return AVAILABLE_POSES.find(pose => pose.id === id);
}