import { useState, useEffect } from 'react';

const useIndianLocations = () => {
  const [statesData, setStatesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch('https://raw.githubusercontent.com/sab99r/Indian-States-And-Districts/master/states-and-districts.json');
        if (!response.ok) {
          throw new Error('Failed to fetch Indian locations data');
        }
        const data = await response.json();
        setStatesData(data.states || []);
      } catch (err) {
        console.error('Error fetching Indian states:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  const getStates = () => {
    return statesData.map(stateObj => stateObj.state).sort();
  };

  const getDistricts = (stateName) => {
    if (!stateName) return [];
    const stateObj = statesData.find(s => s.state === stateName);
    return stateObj ? stateObj.districts.sort() : [];
  };

  return { statesData, loading, error, getStates, getDistricts };
};

export default useIndianLocations;
