import './App.css';
import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [factories, setFactories] = useState([]);
  const [openFactory, setOpenFactory] = useState(null);
  const [history, setHistory] = useState({});

  const fetchData = () => {
    axios.get("http://localhost:5000/api/factories")
      .then(res => {
        const data = res.data;

        // Update history
        setHistory(prev => {
          const newHistory = { ...prev };

          data.forEach(factory => {
            factory.devices.forEach(device => {
              const key = device.deviceID;

              if (!newHistory[key]) newHistory[key] = [];

              newHistory[key].push({
                status: device.status,
                time: new Date().toLocaleTimeString()
              });

              if (newHistory[key].length > 5) {
                newHistory[key].shift();
              }
            });
          });

          return newHistory;
        });

        setFactories(data);
      })
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const getStatusStyle = (status) => {
    if (status === "healthy") return { background: "#d4edda", color: "#155724" };
    if (status === "warning") return { background: "#fff3cd", color: "#856404" };
    return { background: "#f8d7da", color: "#721c24" };
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🏭 Manufacturing Dashboard</h1>

      {factories.map(factory => (
        <div key={factory.name} style={styles.factoryCard}>
          
          {/* Factory Header */}
          <div
            style={styles.factoryHeader}
            onClick={() =>
              setOpenFactory(openFactory === factory.name ? null : factory.name)
            }
          >
            {factory.name}
          </div>

          {/* Devices */}
          {openFactory === factory.name && (
            <div style={styles.deviceGrid}>
              {factory.devices.map(device => (
                <div key={device.deviceID} style={styles.deviceCard}>
                  
                  <h3>{device.deviceID}</h3>

                  <div style={{ ...styles.statusBadge, ...getStatusStyle(device.status) }}>
                    {device.status}
                  </div>

                  <p>🌡 Temp: {device.temperature}°C</p>

                  {/* History */}
                  <div style={styles.historyBox}>
                    <strong>History</strong>
                    {history[device.deviceID]?.map((h, i) => (
                      <div key={i}>
                        {h.time} → {h.status}
                      </div>
                    ))}
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      ))}
    </div>
  );
}

const styles = {
  container: {
    padding: "20px",
    backgroundColor: "#f4f6f8",
    minHeight: "100vh"
  },
  title: {
    textAlign: "center",
    marginBottom: "30px"
  },
  factoryCard: {
    background: "white",
    borderRadius: "10px",
    marginBottom: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
  },
  factoryHeader: {
    padding: "15px",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    borderBottom: "1px solid #eee"
  },
  deviceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "15px",
    padding: "15px"
  },
  deviceCard: {
    background: "#fafafa",
    padding: "15px",
    borderRadius: "8px",
    border: "1px solid #eee"
  },
  statusBadge: {
    padding: "5px 10px",
    borderRadius: "5px",
    display: "inline-block",
    marginBottom: "10px",
    fontWeight: "bold"
  },
  historyBox: {
    marginTop: "10px",
    fontSize: "12px",
    color: "#555"
  }
};

export default App;