
import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const API = "https://santhoshsakthivel.pythonanywhere.com";

function Calendar() {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("taskmate_token");

        const response = await fetch(`${API}/tasks`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Unable to load tasks");
        }

        const data = await response.json();
        setTasks(data);

      } catch (error) {
        console.error("Calendar error:", error);
      }
    };

    fetchTasks();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();

  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getDateTasks = (day) => {
    const date = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0")
    ].join("-");

    return tasks.filter(task => task.due_date === date);
  };

  return (
    <main className="dashboard">

      <div className="welcome">
        <h2>Calendar</h2>
        <p>Track your task deadlines.</p>
      </div>

      <section className="panel">

        <div className="calendar-header">

          <h3>{months[month]} {year}</h3>

          <div className="calendar-controls">
            <div className="calendar-legend">
              <span className="calendar-legend-item">
                <span className="calendar-legend-dot pending" />
                Pending
              </span>
              <span className="calendar-legend-item">
                <span className="calendar-legend-dot completed" />
                Completed
              </span>
            </div>

            <div className="calendar-nav-btns">
              <button onClick={previousMonth} aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>

              <button onClick={nextMonth} aria-label="Next month">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

        </div>

        <div className="calendar-grid">

          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
            <div className="calendar-day-name" key={day}>
              {day}
            </div>
          ))}

          {Array.from({ length: firstDay }).map((_, index) => (
            <div className="calendar-empty-cell" key={`empty-${index}`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1;
            const dateTasks = getDateTasks(day);

            const isToday =
              day === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear();

            return (
              <div
                className={`calendar-date ${isToday ? "today" : ""}`}
                key={day}
              >
                <span className="calendar-date-num">{day}</span>

                {dateTasks.map(task => (
                  <div
                    className={`calendar-task ${
                      task.completed ? "calendar-completed" : ""
                    }`}
                    key={task.id}
                    title={task.name}
                  >
                    {task.name}
                  </div>
                ))}
              </div>
            );
          })}

        </div>

      </section>

    </main>
  );
}

export default Calendar;
