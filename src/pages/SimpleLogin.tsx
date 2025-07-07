export default function SimpleLogin() {
  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      fontFamily: "Inter, sans-serif"
    }}>
      <div style={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        borderRadius: "20px",
        padding: "40px",
        textAlign: "center",
        maxWidth: "400px",
        width: "90%"
      }}>
        <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>SafeZone</h1>
        <p style={{ color: "#94a3b8", marginBottom: "30px" }}>Weather App</p>
        
        <div style={{ marginBottom: "20px" }}>
          <input 
            type="email" 
            placeholder="Email"
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "16px",
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: "12px",
              color: "white",
              fontSize: "16px"
            }}
          />
          <input 
            type="password" 
            placeholder="Password"
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "16px",
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: "12px",
              color: "white",
              fontSize: "16px"
            }}
          />
        </div>
        
        <button style={{
          width: "100%",
          padding: "12px 24px",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          border: "none",
          borderRadius: "12px",
          color: "white",
          fontSize: "16px",
          fontWeight: "600",
          cursor: "pointer"
        }}>
          Sign In
        </button>
        
        <p style={{ marginTop: "20px", fontSize: "14px", color: "#94a3b8" }}>
          Testing Simple Login Component
        </p>
      </div>
    </div>
  );
}
