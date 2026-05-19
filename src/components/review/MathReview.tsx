import React from 'react';
import { AttemptReviewProps } from './AttemptReviewProps';

const MathReview: React.FC<AttemptReviewProps> = ({ attempt }) => {
  return <div>{JSON.stringify(attempt.userAnswer)}</div>;
};

export default MathReview;
