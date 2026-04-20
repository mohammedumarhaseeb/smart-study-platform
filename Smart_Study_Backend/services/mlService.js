import axios from 'axios';

const ML_ENGINE_URL = process.env.ML_ENGINE_URL || 'http://localhost:5001/api/ml';

export const getMarksPrediction = async (studyDuration, focusLevel, previousMarks) => {
    try {
        const response = await axios.post(`${ML_ENGINE_URL}/predict`, {
            study_duration: studyDuration,
            focus_level: focusLevel,
            previous_marks: previousMarks
        });
        return response.data;
    } catch (error) {
        console.error("Error connecting to ML Engine (Predict):", error.message);
        throw new Error("Failed to get prediction from ML engine");
    }
};

export const getBehaviorCluster = async (studyDuration, focusLevel, consistencyScore) => {
    try {
        const response = await axios.post(`${ML_ENGINE_URL}/cluster`, {
            study_duration: studyDuration,
            focus_level: focusLevel,
            consistency_score: consistencyScore
        });
        return response.data;
    } catch (error) {
        console.error("Error connecting to ML Engine (Cluster):", error.message);
        throw new Error("Failed to get cluster from ML engine");
    }
};
