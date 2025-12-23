"""
Lightweight queue system for handling concurrent requests
Uses asyncio.Queue for in-memory queuing
"""

import asyncio
from typing import Dict, Any, Callable
from datetime import datetime
import uuid

class TaskQueue:
    def __init__(self, max_workers: int = 5):
        self.queue = asyncio.Queue()
        self.max_workers = max_workers
        self.workers = []
        self.tasks: Dict[str, Dict[str, Any]] = {}
        self.running = False
    
    async def start(self):
        """Start queue workers"""
        if self.running:
            return
        
        self.running = True
        self.workers = [
            asyncio.create_task(self._worker(i))
            for i in range(self.max_workers)
        ]
        print(f"✅ Queue system started with {self.max_workers} workers")
    
    async def stop(self):
        """Stop queue workers"""
        self.running = False
        for worker in self.workers:
            worker.cancel()
        await asyncio.gather(*self.workers, return_exceptions=True)
        print("🛑 Queue system stopped")
    
    async def _worker(self, worker_id: int):
        """Worker that processes tasks from queue"""
        while self.running:
            try:
                task_id, func, args, kwargs = await asyncio.wait_for(
                    self.queue.get(), 
                    timeout=1.0
                )
                
                print(f"🔄 Worker {worker_id} processing task {task_id}")
                
                try:
                    self.tasks[task_id]["status"] = "processing"
                    self.tasks[task_id]["started_at"] = datetime.now().isoformat()
                    
                    result = await func(*args, **kwargs)
                    
                    self.tasks[task_id]["status"] = "completed"
                    self.tasks[task_id]["result"] = result
                    self.tasks[task_id]["completed_at"] = datetime.now().isoformat()
                    
                    print(f"✅ Worker {worker_id} completed task {task_id}")
                    
                except Exception as e:
                    self.tasks[task_id]["status"] = "failed"
                    self.tasks[task_id]["error"] = str(e)
                    self.tasks[task_id]["completed_at"] = datetime.now().isoformat()
                    print(f"❌ Worker {worker_id} failed task {task_id}: {e}")
                
                finally:
                    self.queue.task_done()
                    
            except asyncio.TimeoutError:
                continue
            except asyncio.CancelledError:
                break
            except Exception as e:
                print(f"❌ Worker {worker_id} error: {e}")
    
    async def enqueue(self, func: Callable, *args, **kwargs) -> str:
        """Add task to queue"""
        task_id = str(uuid.uuid4())
        
        self.tasks[task_id] = {
            "id": task_id,
            "status": "queued",
            "created_at": datetime.now().isoformat(),
            "function": func.__name__
        }
        
        await self.queue.put((task_id, func, args, kwargs))
        print(f"📥 Task {task_id} queued ({self.queue.qsize()} in queue)")
        
        return task_id
    
    def get_task_status(self, task_id: str) -> Dict[str, Any]:
        """Get status of a task"""
        return self.tasks.get(task_id, {"status": "not_found"})
    
    def get_queue_stats(self) -> Dict[str, Any]:
        """Get queue statistics"""
        return {
            "queue_size": self.queue.qsize(),
            "total_tasks": len(self.tasks),
            "workers": self.max_workers,
            "running": self.running,
            "tasks_by_status": {
                "queued": sum(1 for t in self.tasks.values() if t["status"] == "queued"),
                "processing": sum(1 for t in self.tasks.values() if t["status"] == "processing"),
                "completed": sum(1 for t in self.tasks.values() if t["status"] == "completed"),
                "failed": sum(1 for t in self.tasks.values() if t["status"] == "failed")
            }
        }

# Global queue instance
task_queue = TaskQueue(max_workers=5)