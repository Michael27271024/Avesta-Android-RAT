Imports Microsoft.VisualBasic.ApplicationServices

Namespace My
    Partial Friend Class MyApplication

        Private Sub MyApplication_Startup(sender As Object, e As StartupEventArgs) Handles Me.Startup
            AddHandler System.Windows.Forms.Application.ThreadException, AddressOf OnThreadException
            AddHandler System.AppDomain.CurrentDomain.UnhandledException, AddressOf OnUnhandledException
        End Sub

        Private Shared Sub OnThreadException(sender As Object, e As System.Threading.ThreadExceptionEventArgs)
            WriteCrash(e.Exception)
        End Sub

        Private Shared Sub OnUnhandledException(sender As Object, e As System.UnhandledExceptionEventArgs)
            Try
                Dim ex As Exception = TryCast(e.ExceptionObject, Exception)
                If ex Is Nothing Then
                    ex = New Exception("Unhandled exception: " & e.ExceptionObject.ToString())
                End If
                WriteCrash(ex)
            Catch
            End Try
        End Sub

        Private Shared Sub WriteCrash(ex As Exception)
            Try
                Dim p As String = System.IO.Path.Combine(My.Application.Info.DirectoryPath, "AVESTA_crash.log")
                System.IO.File.AppendAllText(p, Now.ToString("yyyy-MM-dd HH:mm:ss") & vbCrLf & _
                    ex.ToString() & vbCrLf & New String("-"c, 60) & vbCrLf)
            Catch
            End Try
        End Sub

    End Class
End Namespace
