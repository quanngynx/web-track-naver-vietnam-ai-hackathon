"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Badge } from "../components/ui/badge"
import { Progress } from "../components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar"
import { User, Edit, GraduationCap, BookOpen, Award, Phone, Mail, MapPin } from "lucide-react"

interface StudentProfile {
  id: string
  name: string
  studentId: string
  email: string
  phone: string
  address: string
  major: string
  year: number
  gpa: number
  avatar?: string
}

interface Subject {
  id: string
  name: string
  code: string
  credits: number
  grade: number
  semester: string
  status: "completed" | "in-progress" | "planned"
}

interface Achievement {
  id: string
  title: string
  description: string
  date: string
  type: "academic" | "extracurricular" | "certification"
}

export function StudentInfo() {
  const [student, setStudent] = useState<StudentProfile>({
    id: "1",
    name: "Nguyễn Văn An",
    studentId: "SV2024001",
    email: "nguyenvanan@email.com",
    phone: "0123456789",
    address: "123 Đường ABC, Quận 1, TP.HCM",
    major: "Công nghệ Thông tin",
    year: 3,
    gpa: 3.45,
  })

  const [subjects] = useState<Subject[]>([
    {
      id: "1",
      name: "Lập trình Web",
      code: "IT301",
      credits: 3,
      grade: 8.5,
      semester: "2023-2024-1",
      status: "completed",
    },
    {
      id: "2",
      name: "Cơ sở dữ liệu",
      code: "IT302",
      credits: 4,
      grade: 7.8,
      semester: "2023-2024-1",
      status: "completed",
    },
    {
      id: "3",
      name: "Trí tuệ nhân tạo",
      code: "IT401",
      credits: 3,
      grade: 0,
      semester: "2023-2024-2",
      status: "in-progress",
    },
    {
      id: "4",
      name: "Phát triển ứng dụng di động",
      code: "IT402",
      credits: 3,
      grade: 0,
      semester: "2024-2025-1",
      status: "planned",
    },
  ])

  const [achievements] = useState<Achievement[]>([
    {
      id: "1",
      title: "Học bổng Khuyến học",
      description: "Đạt học bổng khuyến học năm học 2023-2024",
      date: "2024-01-15",
      type: "academic",
    },
    {
      id: "2",
      title: "Giải nhất Hackathon",
      description: "Giải nhất cuộc thi lập trình Hackathon 2023",
      date: "2023-11-20",
      type: "extracurricular",
    },
    {
      id: "3",
      title: "Chứng chỉ AWS",
      description: "AWS Certified Solutions Architect",
      date: "2023-09-10",
      type: "certification",
    },
  ])

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editedStudent, setEditedStudent] = useState<StudentProfile>(student)

  const updateStudentInfo = () => {
    setStudent(editedStudent)
    setIsEditDialogOpen(false)
  }

  const getSubjectStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "in-progress":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "planned":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getSubjectStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Hoàn thành"
      case "in-progress":
        return "Đang học"
      case "planned":
        return "Dự kiến"
      default:
        return "Khác"
    }
  }

  const getAchievementTypeColor = (type: string) => {
    switch (type) {
      case "academic":
        return "bg-primary text-primary-foreground"
      case "extracurricular":
        return "bg-secondary text-secondary-foreground"
      case "certification":
        return "bg-accent text-accent-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getAchievementTypeLabel = (type: string) => {
    switch (type) {
      case "academic":
        return "Học tập"
      case "extracurricular":
        return "Ngoại khóa"
      case "certification":
        return "Chứng chỉ"
      default:
        return "Khác"
    }
  }

  const completedSubjects = subjects.filter((s) => s.status === "completed")
  const totalCredits = completedSubjects.reduce((sum, subject) => sum + subject.credits, 0)
  const totalGradePoints = completedSubjects.reduce((sum, subject) => sum + subject.grade * subject.credits, 0)
  const calculatedGPA = totalCredits > 0 ? totalGradePoints / totalCredits : 0

  return (
    <div className="space-y-4">
      {/* Profile Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <User className="h-5 w-5" />
            Thông tin cá nhân
          </CardTitle>
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Chỉnh sửa
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Chỉnh sửa thông tin</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Họ và tên</Label>
                  <Input
                    id="name"
                    value={editedStudent.name}
                    onChange={(e) => setEditedStudent({ ...editedStudent, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={editedStudent.email}
                    onChange={(e) => setEditedStudent({ ...editedStudent, email: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input
                    id="phone"
                    value={editedStudent.phone}
                    onChange={(e) => setEditedStudent({ ...editedStudent, phone: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Địa chỉ</Label>
                  <Input
                    id="address"
                    value={editedStudent.address}
                    onChange={(e) => setEditedStudent({ ...editedStudent, address: e.target.value })}
                  />
                </div>
                <Button onClick={updateStudentInfo} className="w-full">
                  Cập nhật
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={student.avatar || "/placeholder.svg"} alt={student.name} />
              <AvatarFallback className="text-lg">
                {student.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <div>
                <h3 className="text-xl font-bold">{student.name}</h3>
                <p className="text-sm text-muted-foreground">MSSV: {student.studentId}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{student.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{student.phone}</span>
                </div>
                <div className="flex items-center gap-2 md:col-span-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{student.address}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 pt-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{student.major}</span>
                </div>
                <Badge variant="secondary">Năm {student.year}</Badge>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">GPA:</span>
                  <Badge className="bg-primary text-primary-foreground">{calculatedGPA.toFixed(2)}</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Academic Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Tiến độ học tập
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{totalCredits}</div>
                <div className="text-sm text-muted-foreground">Tín chỉ đã hoàn thành</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary">
                  {subjects.filter((s) => s.status === "in-progress").length}
                </div>
                <div className="text-sm text-muted-foreground">Môn đang học</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">{calculatedGPA.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">GPA hiện tại</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-muted-foreground">{student.year}/4</div>
                <div className="text-sm text-muted-foreground">Năm học</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Tiến độ tốt nghiệp</span>
                <span>{Math.round((totalCredits / 120) * 100)}%</span>
              </div>
              <Progress value={(totalCredits / 120) * 100} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Information Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="subjects" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="subjects">Môn học</TabsTrigger>
              <TabsTrigger value="achievements">Thành tích</TabsTrigger>
            </TabsList>
            <TabsContent value="subjects" className="p-6">
              <div className="space-y-3">
                {subjects.map((subject) => (
                  <div key={subject.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{subject.name}</h4>
                        <Badge className={`text-xs ${getSubjectStatusColor(subject.status)}`}>
                          {getSubjectStatusLabel(subject.status)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Mã: {subject.code}</span>
                        <span>Tín chỉ: {subject.credits}</span>
                        <span>Học kỳ: {subject.semester}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {subject.status === "completed" && (
                        <div className="text-lg font-bold text-primary">{subject.grade.toFixed(1)}</div>
                      )}
                      {subject.status === "in-progress" && (
                        <div className="text-sm text-muted-foreground">Đang học</div>
                      )}
                      {subject.status === "planned" && <div className="text-sm text-muted-foreground">Dự kiến</div>}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="achievements" className="p-6">
              <div className="space-y-3">
                {achievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <Award className="h-5 w-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm text-balance">{achievement.title}</h4>
                        <Badge className={`text-xs ${getAchievementTypeColor(achievement.type)}`}>
                          {getAchievementTypeLabel(achievement.type)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground text-pretty mb-1">{achievement.description}</p>
                      <span className="text-xs text-muted-foreground">{achievement.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
