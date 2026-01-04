"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "../../components/dashboard/Sidebar";
import Navbar from "../../components/dashboard/Navbar";
import DashboardContent from "../../components/dashboard/DashboardContent";
import BooksContentAdminLibrarian from "../../components/dashboard/BooksContent";
import BooksContentUser from "../../components/user/BorrowBooks";
import MembersContent from "../../components/dashboard/MembersContent";
import TransactionsContent from "../../components/dashboard/TransactionsContent";
import Dashboard from "@/components/user/Dashboard";

const DashboardPage: React.FC = () => {
  const [section, setSection] = useState<string>("dashboard");
  const [role, setRole] = useState<string | null>(null); // null until loaded

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!res.ok) {
          setRole("user"); // fallback if not logged in
          return;
        }
        const data = await res.json();
        setRole(data.user.role); // "admin" | "librarian" | "user"
      } catch (err) {
        console.error("Failed to fetch user role:", err);
        setRole("user");
      }
    };

    fetchUserRole();
  }, []);

  const handleNav = (target: string) => setSection(target);
  const handleLogout = async() =>{
    try{
      const res=await fetch("api/auth/logout",{
        method: "POST",
        credentials: "include"
      });

      if(res.ok){
        window.location.href="/login";
      }
      else{
        console.error("Logout Failed");
      }
    }
    catch(err){
      console.log("Logout Error", err);
    }
  }
    
  const handleViewAll = () => setSection("transactions");
  const handleAddBook = () => alert("Add Book modal would open here");
  const handleAddMember = () => alert("Add Member modal would open here");

  const renderContent = () => {
    if (!role) {
      return <div className="p-4">Loading...</div>;
    }

    switch (section) {
      case "dashboard":
        if (role === "admin" || role === "librarian") {
          return <DashboardContent onViewAll={handleViewAll} />;
        } else {
          return <Dashboard />;
        }

      case "books":
        if (role === "admin" || role === "librarian") {
          return <BooksContentAdminLibrarian onAddBook={handleAddBook} />;
        } else {
          return <BooksContentUser userName="" />;
        }

      case "members":
        return role === "admin" || role==="librarian" ? (
          <MembersContent onAddMember={handleAddMember} />
        ) : (
          <div className="p-4">No Access</div>
        );

      case "transactions":
        return <TransactionsContent />;

      case "reports":
        return role === "admin" ? (
          <div className="p-4">Reports & Analytics Placeholder</div>
        ) : (
          <div className="p-4">No Access</div>
        );

      case "settings":
        return <div className="p-4">Settings Placeholder</div>;

      default:
        return <DashboardContent onViewAll={handleViewAll} />;
    }
  };

  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sidebar currentSection={section} onNavigate={handleNav} role={role ?? "user"} />

      {/* Main content */}
      <div className="flex-grow-1 d-flex flex-column">
        <Navbar onLogout={handleLogout} />
        <div
          className="p-4 flex-grow-1"
          style={{ overflowY: "auto", backgroundColor: "#f8f9fa" }}
        >
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
